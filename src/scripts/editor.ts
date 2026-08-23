/**
 * Rich text editor for post bodies.
 *
 * Tiptap over ProseMirror, producing plain semantic HTML that the public
 * `.prose-body` styles already know how to render. Images are uploaded to
 * the API and embedded by absolute URL, so they survive being rendered on
 * the Cloudflare origin.
 */

import { Editor } from '@tiptap/core';
import StarterKit from '@tiptap/starter-kit';
import Image from '@tiptap/extension-image';
import Link from '@tiptap/extension-link';
import Placeholder from '@tiptap/extension-placeholder';

type ToolButton = {
  /** Label shown in the toolbar. */
  label: string;
  title: string;
  /** Applied when the mark/node is active. */
  isActive?: (e: Editor) => boolean;
  run: (e: Editor, ctx: EditorContext) => void;
  /** Renders as its own group separator before this button. */
  divider?: boolean;
};

interface EditorContext {
  api: string;
  token: () => string | null;
  notify: (message: string, kind?: 'ok' | 'error') => void;
}

const TOOLS: ToolButton[] = [
  { label: 'H1', title: 'Heading 1', isActive: (e) => e.isActive('heading', { level: 1 }), run: (e) => e.chain().focus().toggleHeading({ level: 1 }).run() },
  { label: 'H2', title: 'Heading 2', isActive: (e) => e.isActive('heading', { level: 2 }), run: (e) => e.chain().focus().toggleHeading({ level: 2 }).run() },
  { label: 'H3', title: 'Heading 3', isActive: (e) => e.isActive('heading', { level: 3 }), run: (e) => e.chain().focus().toggleHeading({ level: 3 }).run() },
  { label: 'H4', title: 'Heading 4', isActive: (e) => e.isActive('heading', { level: 4 }), run: (e) => e.chain().focus().toggleHeading({ level: 4 }).run() },
  { label: '¶', title: 'Paragraph', isActive: (e) => e.isActive('paragraph'), run: (e) => e.chain().focus().setParagraph().run() },

  { label: 'B', title: 'Bold (Ctrl+B)', divider: true, isActive: (e) => e.isActive('bold'), run: (e) => e.chain().focus().toggleBold().run() },
  { label: 'I', title: 'Italic (Ctrl+I)', isActive: (e) => e.isActive('italic'), run: (e) => e.chain().focus().toggleItalic().run() },
  { label: 'S', title: 'Strikethrough', isActive: (e) => e.isActive('strike'), run: (e) => e.chain().focus().toggleStrike().run() },
  { label: '<>', title: 'Inline code', isActive: (e) => e.isActive('code'), run: (e) => e.chain().focus().toggleCode().run() },

  { label: '• List', title: 'Bullet list', divider: true, isActive: (e) => e.isActive('bulletList'), run: (e) => e.chain().focus().toggleBulletList().run() },
  { label: '1. List', title: 'Numbered list', isActive: (e) => e.isActive('orderedList'), run: (e) => e.chain().focus().toggleOrderedList().run() },
  { label: '❝', title: 'Blockquote', isActive: (e) => e.isActive('blockquote'), run: (e) => e.chain().focus().toggleBlockquote().run() },
  { label: 'Code block', title: 'Code block', isActive: (e) => e.isActive('codeBlock'), run: (e) => e.chain().focus().toggleCodeBlock().run() },
  { label: '―', title: 'Horizontal rule', run: (e) => e.chain().focus().setHorizontalRule().run() },

  {
    label: 'Link',
    title: 'Add or edit link',
    divider: true,
    isActive: (e) => e.isActive('link'),
    run: (e) => {
      const previous = e.getAttributes('link').href ?? '';
      const url = window.prompt('Link URL (leave empty to remove)', previous);
      if (url === null) return;
      if (url === '') {
        e.chain().focus().extendMarkRange('link').unsetLink().run();
        return;
      }
      e.chain().focus().extendMarkRange('link').setLink({ href: url }).run();
    },
  },
  {
    label: 'Image',
    title: 'Upload an image',
    run: (e, ctx) => pickAndUploadImage(e, ctx),
  },
  {
    label: 'Image URL',
    title: 'Embed an image by URL',
    run: (e) => {
      const url = window.prompt('Image URL');
      if (url) e.chain().focus().setImage({ src: url }).run();
    },
  },

  { label: '↺', title: 'Undo (Ctrl+Z)', divider: true, run: (e) => e.chain().focus().undo().run() },
  { label: '↻', title: 'Redo (Ctrl+Shift+Z)', run: (e) => e.chain().focus().redo().run() },
  {
    label: 'Clear',
    title: 'Strip formatting from selection',
    run: (e) => e.chain().focus().unsetAllMarks().clearNodes().run(),
  },
];

async function uploadImage(file: File, ctx: EditorContext): Promise<string | null> {
  const body = new FormData();
  body.set('image', file);

  try {
    const res = await fetch(`${ctx.api}/api/images`, {
      method: 'POST',
      headers: { authorization: `Bearer ${ctx.token() ?? ''}` },
      body,
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      ctx.notify((data as any).error || 'Image upload failed.', 'error');
      return null;
    }
    return (data as any).url as string;
  } catch {
    ctx.notify('Could not reach the server.', 'error');
    return null;
  }
}

function pickAndUploadImage(editor: Editor, ctx: EditorContext) {
  const input = document.createElement('input');
  input.type = 'file';
  input.accept = 'image/png,image/jpeg,image/webp,image/gif,image/avif';
  input.addEventListener('change', async () => {
    const file = input.files?.[0];
    if (!file) return;
    ctx.notify('Uploading image…');
    const url = await uploadImage(file, ctx);
    if (url) {
      editor.chain().focus().setImage({ src: url, alt: file.name }).run();
      ctx.notify('Image added.');
    }
  });
  input.click();
}

export function createPostEditor(opts: {
  mount: HTMLElement;
  toolbar: HTMLElement;
  /** Hidden input the form submits. */
  output: HTMLInputElement | HTMLTextAreaElement;
  context: EditorContext;
}) {
  const { mount, toolbar, output, context } = opts;

  const editor = new Editor({
    element: mount,
    extensions: [
      StarterKit.configure({ heading: { levels: [1, 2, 3, 4] } }),
      Image.configure({ inline: false, allowBase64: false }),
      Link.configure({ openOnClick: false, autolink: true, protocols: ['http', 'https', 'mailto'] }),
      Placeholder.configure({ placeholder: 'Write the post…' }),
    ],
    content: output.value || '',
    editorProps: {
      attributes: {
        class: 'prose-body tiptap-surface focus:outline-none',
      },
      // Paste or drag an image straight into the document.
      handlePaste(view, event) {
        const file = Array.from(event.clipboardData?.files ?? [])[0];
        if (!file || !file.type.startsWith('image/')) return false;
        event.preventDefault();
        uploadImage(file, context).then(
          (url) => url && editor.chain().focus().setImage({ src: url }).run()
        );
        return true;
      },
      handleDrop(view, event) {
        const file = Array.from((event as DragEvent).dataTransfer?.files ?? [])[0];
        if (!file || !file.type.startsWith('image/')) return false;
        event.preventDefault();
        uploadImage(file, context).then(
          (url) => url && editor.chain().focus().setImage({ src: url }).run()
        );
        return true;
      },
    },
    onUpdate({ editor }) {
      // Keep the hidden field in sync so the existing submit handler is unchanged.
      const html = editor.getHTML();
      output.value = html === '<p></p>' ? '' : html;
    },
  });

  /* ── Toolbar ── */
  toolbar.innerHTML = '';
  const buttons: { el: HTMLButtonElement; tool: ToolButton }[] = [];

  for (const tool of TOOLS) {
    if (tool.divider) {
      const sep = document.createElement('span');
      sep.className = 'mx-1 h-5 w-px shrink-0 bg-border';
      sep.setAttribute('aria-hidden', 'true');
      toolbar.appendChild(sep);
    }

    const button = document.createElement('button');
    button.type = 'button';
    button.title = tool.title;
    button.textContent = tool.label;
    button.className =
      'shrink-0 rounded-md border border-transparent px-2 py-1 font-mono text-xs text-fg-muted transition-colors hover:border-border hover:bg-surface hover:text-fg';
    // Without this the button takes focus on mousedown, ProseMirror loses its
    // selection, and the next keystroke lands in the wrong place — typing
    // "bold" after clicking Bold would come out as "oldafter".
    button.addEventListener('mousedown', (event) => event.preventDefault());
    button.addEventListener('click', () => tool.run(editor, context));
    toolbar.appendChild(button);
    buttons.push({ el: button, tool });
  }

  const refresh = () => {
    for (const { el, tool } of buttons) {
      if (!tool.isActive) continue;
      const active = tool.isActive(editor);
      el.classList.toggle('bg-fg', active);
      el.classList.toggle('text-bg', active);
      el.classList.toggle('border-fg', active);
      el.classList.toggle('text-fg-muted', !active);
    }
  };

  editor.on('selectionUpdate', refresh);
  editor.on('transaction', refresh);
  refresh();

  return {
    editor,
    /** Load existing HTML when editing a post. */
    setContent(html: string) {
      editor.commands.setContent(html || '');
      output.value = html || '';
      refresh();
    },
    clear() {
      editor.commands.clearContent();
      output.value = '';
      refresh();
    },
  };
}
