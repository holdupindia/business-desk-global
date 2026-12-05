'use client';

import { useEditor, EditorContent } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import Underline from '@tiptap/extension-underline';
import Link from '@tiptap/extension-link';
import Image from '@tiptap/extension-image';
import {
  Bold,
  Italic,
  Underline as UnderlineIcon,
  Heading1,
  Heading2,
  Heading3,
  Quote,
  List,
  ListOrdered,
  Link as LinkIcon,
  Image as ImageIcon,
  Undo,
  Redo,
  Minus,
  Code,
} from 'lucide-react';

interface RichTextEditorProps {
  content: string;
  onChange: (html: string) => void;
}

export default function RichTextEditor({ content, onChange }: RichTextEditorProps) {
  const editor = useEditor({
    extensions: [
      StarterKit.configure({
        heading: {
          levels: [1, 2, 3],
        },
      }),
      Underline,
      Link.configure({
        openOnClick: false,
      }),
      Image,
    ],
    content,
    editorProps: {
      attributes: {
        class:
          'min-h-[480px] p-5 sm:p-6 text-base sm:text-lg font-sans leading-relaxed text-neutral-900 focus:outline-none focus:ring-0',
      },
    },
    onUpdate: ({ editor }) => {
      onChange(editor.getHTML());
    },
    immediatelyRender: false,
  });

  if (!editor) return null;

  function setLink() {
    const previousUrl = editor?.getAttributes('link').href;
    const url = window.prompt('Enter URL:', previousUrl);

    if (url === null) return;
    if (url === '') {
      editor?.chain().focus().extendMarkRange('link').unsetLink().run();
      return;
    }

    editor?.chain().focus().extendMarkRange('link').setLink({ href: url }).run();
  }

  function addImage() {
    const url = window.prompt('Enter direct image URL:');
    if (url) {
      editor?.chain().focus().setImage({ src: url }).run();
    }
  }

  return (
    <div className="border border-neutral-300 rounded-xs bg-white overflow-hidden shadow-xs">
      {/* Editorial Formatting Toolbar */}
      <div className="bg-neutral-100 border-b border-neutral-200 p-2 flex flex-wrap items-center gap-1 text-neutral-700">
        <button
          type="button"
          onClick={() => editor.chain().focus().toggleBold().run()}
          className={`p-1.5 rounded-xs hover:bg-neutral-200 transition ${
            editor.isActive('bold') ? 'bg-neutral-300 text-black font-black' : ''
          }`}
          title="Bold"
        >
          <Bold size={15} />
        </button>

        <button
          type="button"
          onClick={() => editor.chain().focus().toggleItalic().run()}
          className={`p-1.5 rounded-xs hover:bg-neutral-200 transition ${
            editor.isActive('italic') ? 'bg-neutral-300 text-black' : ''
          }`}
          title="Italic"
        >
          <Italic size={15} />
        </button>

        <button
          type="button"
          onClick={() => editor.chain().focus().toggleUnderline().run()}
          className={`p-1.5 rounded-xs hover:bg-neutral-200 transition ${
            editor.isActive('underline') ? 'bg-neutral-300 text-black' : ''
          }`}
          title="Underline"
        >
          <UnderlineIcon size={15} />
        </button>

        <span className="w-px h-5 bg-neutral-300 mx-1"></span>

        <button
          type="button"
          onClick={() => editor.chain().focus().toggleHeading({ level: 1 }).run()}
          className={`p-1.5 rounded-xs hover:bg-neutral-200 transition ${
            editor.isActive('heading', { level: 1 }) ? 'bg-neutral-300 text-black font-bold' : ''
          }`}
          title="Heading 1"
        >
          <Heading1 size={15} />
        </button>

        <button
          type="button"
          onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()}
          className={`p-1.5 rounded-xs hover:bg-neutral-200 transition ${
            editor.isActive('heading', { level: 2 }) ? 'bg-neutral-300 text-black font-bold' : ''
          }`}
          title="Heading 2"
        >
          <Heading2 size={15} />
        </button>

        <button
          type="button"
          onClick={() => editor.chain().focus().toggleHeading({ level: 3 }).run()}
          className={`p-1.5 rounded-xs hover:bg-neutral-200 transition ${
            editor.isActive('heading', { level: 3 }) ? 'bg-neutral-300 text-black font-bold' : ''
          }`}
          title="Heading 3"
        >
          <Heading3 size={15} />
        </button>

        <span className="w-px h-5 bg-neutral-300 mx-1"></span>

        <button
          type="button"
          onClick={() => editor.chain().focus().toggleBlockquote().run()}
          className={`p-1.5 rounded-xs hover:bg-neutral-200 transition ${
            editor.isActive('blockquote') ? 'bg-neutral-300 text-black' : ''
          }`}
          title="Blockquote"
        >
          <Quote size={15} />
        </button>

        <button
          type="button"
          onClick={() => editor.chain().focus().toggleBulletList().run()}
          className={`p-1.5 rounded-xs hover:bg-neutral-200 transition ${
            editor.isActive('bulletList') ? 'bg-neutral-300 text-black' : ''
          }`}
          title="Bullet List"
        >
          <List size={15} />
        </button>

        <button
          type="button"
          onClick={() => editor.chain().focus().toggleOrderedList().run()}
          className={`p-1.5 rounded-xs hover:bg-neutral-200 transition ${
            editor.isActive('orderedList') ? 'bg-neutral-300 text-black' : ''
          }`}
          title="Numbered List"
        >
          <ListOrdered size={15} />
        </button>

        <button
          type="button"
          onClick={() => editor.chain().focus().setHorizontalRule().run()}
          className="p-1.5 rounded-xs hover:bg-neutral-200 transition"
          title="Horizontal Divider"
        >
          <Minus size={15} />
        </button>

        <span className="w-px h-5 bg-neutral-300 mx-1"></span>

        <button
          type="button"
          onClick={setLink}
          className={`p-1.5 rounded-xs hover:bg-neutral-200 transition ${
            editor.isActive('link') ? 'bg-neutral-300 text-[#800974]' : ''
          }`}
          title="Insert Link"
        >
          <LinkIcon size={15} />
        </button>

        <button
          type="button"
          onClick={addImage}
          className="p-1.5 rounded-xs hover:bg-neutral-200 transition"
          title="Embed Image in Story"
        >
          <ImageIcon size={15} />
        </button>

        <span className="w-px h-5 bg-neutral-300 mx-1"></span>

        <button
          type="button"
          onClick={() => editor.chain().focus().undo().run()}
          disabled={!editor.can().undo()}
          className="p-1.5 rounded-xs hover:bg-neutral-200 transition disabled:opacity-30"
          title="Undo"
        >
          <Undo size={15} />
        </button>

        <button
          type="button"
          onClick={() => editor.chain().focus().redo().run()}
          disabled={!editor.can().redo()}
          className="p-1.5 rounded-xs hover:bg-neutral-200 transition disabled:opacity-30"
          title="Redo"
        >
          <Redo size={15} />
        </button>
      </div>

      {/* Editor Content Area */}
      <EditorContent editor={editor} />
    </div>
  );
}

