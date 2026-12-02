import React, { useEffect, useRef, useState } from 'react';
import { Box, Button, Dialog, DialogActions, DialogContent, DialogTitle, Divider, IconButton, Menu, MenuItem, Typography } from '@mui/material';
import {
  FormatAlignCenter,
  FormatAlignJustify,
  FormatAlignLeft,
  FormatAlignRight,
  FormatBold,
  FormatItalic,
  FormatListBulleted,
  FormatListNumbered,
  FormatSize,
  FormatUnderlined,
  ImageOutlined,
  Link as LinkIcon,
  LinkOff,
  Redo,
  Undo,
} from '@mui/icons-material';
import { EditorContent, useEditor, useEditorState, type Editor } from '@tiptap/react';
import type { EditorView } from '@tiptap/pm/view';
import StarterKit from '@tiptap/starter-kit';
import Image from '@tiptap/extension-image';
import TextAlign from '@tiptap/extension-text-align';
import Placeholder from '@tiptap/extension-placeholder';
import { TextField } from './textfield';
import { isRichTextEmpty, readLimitedFile, toRichTextHtml, toSafeUrl } from './richTextUtils';
import { themeColor } from '../theme/theme';

const createExtensions = (placeholder: string) => [
  StarterKit.configure({
    heading: { levels: [1, 2, 3] },
    link: {
      openOnClick: false,
      autolink: true,
      linkOnPaste: true,
      HTMLAttributes: { rel: 'noopener noreferrer', target: '_blank' },
    },
  }),
  TextAlign.configure({ types: ['heading', 'paragraph'] }),
  Image.configure({ allowBase64: true }),
  Placeholder.configure({ placeholder }),
];

const insertImageFiles = async (view: EditorView, files: File[]) => {
  for (const file of files) {
    const src = await readLimitedFile(file);
    if (!src) continue;
    const { state } = view;
    const node = state.schema.nodes.image.create({ src, alt: file.name });
    view.dispatch(state.tr.replaceSelectionWith(node).scrollIntoView());
  }
};

const isImage = (file: File) => file.type.startsWith('image/');

const useRichEditor = (
  value: string,
  options: { placeholder?: string; editable: boolean; onChange?: (html: string) => void }
) => {
  const { placeholder = '', editable, onChange } = options;
  const onChangeRef = useRef(onChange);
  useEffect(() => {
    onChangeRef.current = onChange;
  }, [onChange]);

  const editor = useEditor({
    extensions: createExtensions(placeholder),
    content: toRichTextHtml(value),
    editable,
    immediatelyRender: false,
    onUpdate: ({ editor: instance }) => onChangeRef.current?.(instance.getHTML()),
    editorProps: {
      handlePaste: (view, event) => {
        const files = Array.from(event.clipboardData?.files ?? []).filter(isImage);
        if (files.length === 0) return false;
        event.preventDefault();
        void insertImageFiles(view, files);
        return true;
      },
      handleDrop: (view, event) => {
        const files = Array.from(event.dataTransfer?.files ?? []).filter(isImage);
        if (files.length === 0) return false;
        event.preventDefault();
        void insertImageFiles(view, files);
        return true;
      },
    },
  });

  useEffect(() => {
    editor?.setEditable(editable);
  }, [editor, editable]);

  // Sync external value changes (e.g. another record opened) without resetting the caret while typing.
  useEffect(() => {
    if (!editor) return;
    const next = toRichTextHtml(value);
    if (next !== editor.getHTML()) {
      editor.commands.setContent(next, { emitUpdate: false });
    }
  }, [editor, value]);

  return editor;
};

const ToolbarButton: React.FC<{
  title: string;
  active?: boolean;
  disabled?: boolean;
  onClick: (e: React.MouseEvent<HTMLButtonElement>) => void;
  children: React.ReactNode;
}> = ({ title, active, disabled, onClick, children }) => (
  <IconButton
    size="small"
    title={title}
    aria-label={title}
    disabled={disabled}
    // Keeps the editor selection while clicking toolbar buttons.
    onMouseDown={(e) => e.preventDefault()}
    onClick={onClick}
    sx={{
      borderRadius: 1,
      color: themeColor(active ? '#0B5D3B' : '#374151'),
      backgroundColor: themeColor(active ? '#E6F4EC' : 'transparent', 'surface'),
      '&:hover': { backgroundColor: themeColor(active ? '#D1EBDD' : '#F3F4F6', 'surface') },
    }}
  >
    {children}
  </IconButton>
);

const RichTextToolbar: React.FC<{ editor: Editor | null; focused: boolean }> = ({ editor, focused }) => {
  const [linkDialogOpen, setLinkDialogOpen] = useState(false);
  const [linkUrl, setLinkUrl] = useState('');
  const [formatAnchor, setFormatAnchor] = useState<HTMLElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  // Stay visible while the format menu or link dialog has focus.
  const visible = focused || Boolean(formatAnchor) || linkDialogOpen;

  const active = useEditorState({
    editor,
    selector: ({ editor: e }) => ({
      bold: e?.isActive('bold') ?? false,
      italic: e?.isActive('italic') ?? false,
      underline: e?.isActive('underline') ?? false,
      bulletList: e?.isActive('bulletList') ?? false,
      orderedList: e?.isActive('orderedList') ?? false,
      link: e?.isActive('link') ?? false,
      paragraph: e?.isActive('paragraph') ?? false,
      h1: e?.isActive('heading', { level: 1 }) ?? false,
      h2: e?.isActive('heading', { level: 2 }) ?? false,
      h3: e?.isActive('heading', { level: 3 }) ?? false,
      alignLeft: e?.isActive({ textAlign: 'left' }) ?? false,
      alignCenter: e?.isActive({ textAlign: 'center' }) ?? false,
      alignRight: e?.isActive({ textAlign: 'right' }) ?? false,
      alignJustify: e?.isActive({ textAlign: 'justify' }) ?? false,
      canUndo: e?.can().undo() ?? false,
      canRedo: e?.can().redo() ?? false,
    }),
  });

  const openLinkDialog = () => {
    if (!editor) return;
    setLinkUrl(editor.getAttributes('link').href || '');
    setLinkDialogOpen(true);
  };

  const applyLink = () => {
    if (!editor) return;
    const trimmed = linkUrl.trim();
    if (!trimmed) {
      editor.chain().focus().extendMarkRange('link').unsetLink().run();
    } else {
      const href = toSafeUrl(trimmed);
      if (!href) {
        alert('Please enter a valid http(s) link.');
        return;
      }
      editor.chain().focus().extendMarkRange('link').setLink({ href }).run();
    }
    setLinkDialogOpen(false);
  };

  const handleImageFile = async (files: FileList | null) => {
    const file = files?.[0];
    if (!file || !editor) return;
    const src = await readLimitedFile(file);
    if (src) editor.chain().focus().setImage({ src, alt: file.name }).run();
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const run = (fn: (e: Editor) => void) => () => {
    if (editor) fn(editor);
  };

  // Runs a command from the Format menu and closes it.
  const pick = (fn: (e: Editor) => void) => () => {
    setFormatAnchor(null);
    run(fn)();
  };

  return (
    <>
      <Box
        sx={{
          display: visible ? 'flex' : 'none',
          alignItems: 'center',
          gap: 0.25,
          px: 0.5,
          py: 0.25,
          borderBottom: themeColor('1px solid #E5E7EB', 'border'),
          backgroundColor: themeColor('#F9FAFB', 'surface'),
        }}
      >
        <ToolbarButton title="Format" active={Boolean(formatAnchor)} onClick={(e) => setFormatAnchor(e.currentTarget)}>
          <FormatSize fontSize="small" />
        </ToolbarButton>
        <Divider orientation="vertical" flexItem sx={{ mx: 0.5 }} />
        <ToolbarButton title="Bold" active={active?.bold} onClick={run((e) => e.chain().focus().toggleBold().run())}>
          <FormatBold fontSize="small" />
        </ToolbarButton>
        <ToolbarButton title="Italic" active={active?.italic} onClick={run((e) => e.chain().focus().toggleItalic().run())}>
          <FormatItalic fontSize="small" />
        </ToolbarButton>
        <ToolbarButton title="Underline" active={active?.underline} onClick={run((e) => e.chain().focus().toggleUnderline().run())}>
          <FormatUnderlined fontSize="small" />
        </ToolbarButton>
        <Divider orientation="vertical" flexItem sx={{ mx: 0.5 }} />
        <ToolbarButton title="Insert link" active={active?.link} onClick={openLinkDialog}>
          <LinkIcon fontSize="small" />
        </ToolbarButton>
        {active?.link && (
          <ToolbarButton title="Remove link" onClick={run((e) => e.chain().focus().extendMarkRange('link').unsetLink().run())}>
            <LinkOff fontSize="small" />
          </ToolbarButton>
        )}
        <ToolbarButton title="Insert image (max 1 MB)" onClick={() => fileInputRef.current?.click()}>
          <ImageOutlined fontSize="small" />
        </ToolbarButton>
        <Divider orientation="vertical" flexItem sx={{ mx: 0.5 }} />
        <ToolbarButton title="Undo" disabled={!active?.canUndo} onClick={run((e) => e.chain().focus().undo().run())}>
          <Undo fontSize="small" />
        </ToolbarButton>
        <ToolbarButton title="Redo" disabled={!active?.canRedo} onClick={run((e) => e.chain().focus().redo().run())}>
          <Redo fontSize="small" />
        </ToolbarButton>
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          hidden
          onChange={(e) => void handleImageFile(e.target.files)}
        />
      </Box>

      <Menu
        anchorEl={formatAnchor}
        open={Boolean(formatAnchor)}
        onClose={() => setFormatAnchor(null)}
        slotProps={{ paper: { sx: { minWidth: 170 } } }}
      >
        <MenuItem dense selected={active?.paragraph} onClick={pick((e) => e.chain().focus().setParagraph().run())}>Paragraph</MenuItem>
        <MenuItem dense selected={active?.h1} onClick={pick((e) => e.chain().focus().toggleHeading({ level: 1 }).run())}>Heading 1</MenuItem>
        <MenuItem dense selected={active?.h2} onClick={pick((e) => e.chain().focus().toggleHeading({ level: 2 }).run())}>Heading 2</MenuItem>
        <MenuItem dense selected={active?.h3} onClick={pick((e) => e.chain().focus().toggleHeading({ level: 3 }).run())}>Heading 3</MenuItem>
        <Divider />
        <MenuItem dense selected={active?.bulletList} onClick={pick((e) => e.chain().focus().toggleBulletList().run())}>
          <FormatListBulleted fontSize="small" sx={{ mr: 1 }} /> Bulleted list
        </MenuItem>
        <MenuItem dense selected={active?.orderedList} onClick={pick((e) => e.chain().focus().toggleOrderedList().run())}>
          <FormatListNumbered fontSize="small" sx={{ mr: 1 }} /> Numbered list
        </MenuItem>
        <Divider />
        <MenuItem dense selected={active?.alignLeft} onClick={pick((e) => e.chain().focus().setTextAlign('left').run())}>
          <FormatAlignLeft fontSize="small" sx={{ mr: 1 }} /> Align left
        </MenuItem>
        <MenuItem dense selected={active?.alignCenter} onClick={pick((e) => e.chain().focus().setTextAlign('center').run())}>
          <FormatAlignCenter fontSize="small" sx={{ mr: 1 }} /> Align center
        </MenuItem>
        <MenuItem dense selected={active?.alignRight} onClick={pick((e) => e.chain().focus().setTextAlign('right').run())}>
          <FormatAlignRight fontSize="small" sx={{ mr: 1 }} /> Align right
        </MenuItem>
        <MenuItem dense selected={active?.alignJustify} onClick={pick((e) => e.chain().focus().setTextAlign('justify').run())}>
          <FormatAlignJustify fontSize="small" sx={{ mr: 1 }} /> Justify
        </MenuItem>
      </Menu>

      <Dialog
        open={linkDialogOpen}
        onClose={() => setLinkDialogOpen(false)}
        maxWidth="xs"
        fullWidth
        slotProps={{ paper: { sx: { border: themeColor('1px solid #E2E8F0', 'border') } } }}
      >
        <DialogTitle sx={{ fontSize: '1rem', fontWeight: 700 }}>Insert link</DialogTitle>
        <DialogContent>
          <TextField
            label="URL"
            fullWidth
            autoFocus
            value={linkUrl}
            placeholder="https://"
            onChange={(e) => setLinkUrl(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                applyLink();
              }
            }}
          />
          <Typography variant="caption" sx={{ display: 'block', mt: 1, color: themeColor('#6B7280') }}>
            Leave empty and apply to remove the link.
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setLinkDialogOpen(false)}>Cancel</Button>
          <Button variant="contained" onClick={applyLink}>
            Apply
          </Button>
        </DialogActions>
      </Dialog>
    </>
  );
};

const EditorSurface: React.FC<{ editor: Editor | null; minHeight: number; padded: boolean }> = ({
  editor,
  minHeight,
  padded,
}) => (
  <Box
    sx={{
      px: padded ? 1.25 : 0,
      py: padded ? 1 : 0,
      fontSize: '0.8125rem',
      color: themeColor('#111827'),
      '& .ProseMirror': {
        minHeight: `${minHeight}px`,
        outline: 'none',
        lineHeight: 1.55,
        wordBreak: 'break-word',
      },
      '& .ProseMirror p': { margin: '0 0 0.5em' },
      '& .ProseMirror h1': { fontSize: '1.25rem', fontWeight: 700, margin: '0.5em 0 0.3em' },
      '& .ProseMirror h2': { fontSize: '1.05rem', fontWeight: 700, margin: '0.5em 0 0.3em' },
      '& .ProseMirror h3': { fontSize: '0.95rem', fontWeight: 700, margin: '0.5em 0 0.3em' },
      '& .ProseMirror ul, & .ProseMirror ol': { paddingLeft: '1.5em', margin: '0.25em 0' },
      '& .ProseMirror a': { color: themeColor('#0B5D3B'), textDecoration: 'underline' },
      '& .ProseMirror img': {
        maxWidth: '100%',
        height: 'auto',
        display: 'block',
        borderRadius: 1,
        margin: '0.5em 0',
      },
      '& .ProseMirror img.ProseMirror-selectedNode': { outline: themeColor('2px solid #0B5D3B', 'border') },
      '& .ProseMirror p.is-editor-empty:first-of-type::before': {
        content: 'attr(data-placeholder)',
        color: themeColor('#9CA3AF'),
        float: 'left',
        height: 0,
        pointerEvents: 'none',
      },
    }}
  >
    <EditorContent editor={editor} />
  </Box>
);

export interface IRichTextProps {
  label?: string;
  value: string;
  onChange: (html: string) => void;
  placeholder?: string;
  disabled?: boolean;
  requiredMark?: boolean;
  error?: boolean;
  helperText?: string;
  minHeight?: number;
}

export const RichText: React.FC<IRichTextProps> = ({
  label,
  value,
  onChange,
  placeholder,
  disabled = false,
  requiredMark,
  error = false,
  helperText,
  minHeight = 80,
}) => {
  const editor = useRichEditor(value, { placeholder, editable: !disabled, onChange });
  const [focused, setFocused] = useState(false);
  // Empty fields show a one-line prompt until the user clicks them
  const [active, setActive] = useState(false);
  const isEmpty = isRichTextEmpty(value);
  const showEditor = disabled || active || !isEmpty;
  const promptText = placeholder || (label ? `Click to add ${label}` : 'Click to add text');

  useEffect(() => {
    if (active && editor) editor.commands.focus('end');
  }, [active, editor]);

  return (
    <Box sx={{ width: '100%' }}>
      {label && (
        <Typography variant="caption" sx={{ display: 'block', mb: 0.25, fontWeight: 600, color: themeColor('#374151'), fontSize: '0.75rem' }}>
          {label}
          {requiredMark && <span style={{ color: themeColor('#D32F2F'), marginLeft: 2 }}>*</span>}
        </Typography>
      )}
      {!showEditor && (
        <Box
          component="button"
          type="button"
          onClick={() => setActive(true)}
          aria-label={promptText}
          sx={{
            display: 'block',
            width: '100%',
            textAlign: 'left',
            px: 1.25,
            py: 0.75,
            font: 'inherit',
            fontSize: '0.8125rem',
            color: themeColor('#9CA3AF'),
            backgroundColor: themeColor('#FFFFFF', 'surface'),
            border: '1px dashed',
            borderColor: themeColor(error ? '#D32F2F' : '#CBD5E1', 'border'),
            borderRadius: 1,
            cursor: 'text',
            '&:hover': { borderColor: themeColor('#0B5D3B', 'border'), color: themeColor('#6B7280') },
          }}
        >
          {promptText}
        </Box>
      )}
      <Box
        onFocus={() => setFocused(true)}
        onBlur={(e) => {
          if (e.currentTarget.contains(e.relatedTarget as Node | null)) return;
          setFocused(false);
          if (isEmpty) setActive(false);
        }}
        sx={{
          display: showEditor ? 'block' : 'none',
          border: '1px solid',
          borderColor: themeColor(error ? '#D32F2F' : '#D1D5DB', 'border'),
          borderRadius: 1,
          overflow: 'hidden',
          backgroundColor: themeColor(disabled ? '#F8FAF9' : '#FFFFFF', 'surface'),
          '&:focus-within': { borderColor: themeColor(error ? '#D32F2F' : '#0B5D3B', 'border') },
        }}
      >
        {!disabled && <RichTextToolbar editor={editor} focused={focused} />}
        <EditorSurface editor={editor} minHeight={minHeight} padded />
      </Box>
      {helperText && (
        <Typography variant="caption" sx={{ display: 'block', mt: 0.5, color: themeColor(error ? '#D32F2F' : '#6B7280') }}>
          {helperText}
        </Typography>
      )}
    </Box>
  );
};

/** Read-only rendering of stored rich text (sanitized by the editor schema). */
export const RichTextView: React.FC<{ value: string }> = ({ value }) => {
  const editor = useRichEditor(value, { editable: false });
  return <EditorSurface editor={editor} minHeight={0} padded={false} />;
};
