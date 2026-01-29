import { useRef, useImperativeHandle, forwardRef } from "react";
import { Bold, Italic, List, Trash2 } from "lucide-react";
import { IconButton } from "./IconButton";
import { ToggleSwitch } from "./ToggleSwitch";

export interface InputEditorRef {
  getContent: () => string;
  clearContent: () => void;
}

interface InputEditorProps {
  onConvert: () => void;
  onClear: () => void;
  removeLineBreaks: boolean;
  onRemoveLineBreaksChange: (value: boolean) => void;
  replaceNonAscii: boolean;
  onReplaceNonAsciiChange: (value: boolean) => void;
}

export const InputEditor = forwardRef<InputEditorRef, InputEditorProps>(function InputEditor(
  {
    onConvert,
    onClear,
    removeLineBreaks,
    onRemoveLineBreaksChange,
    replaceNonAscii,
    onReplaceNonAsciiChange,
  },
  ref,
) {
  const editorRef = useRef<HTMLDivElement>(null);

  useImperativeHandle(ref, () => ({
    getContent: () => editorRef.current?.innerHTML ?? "",
    clearContent: () => {
      if (editorRef.current) {
        editorRef.current.innerHTML = "";
      }
    },
  }));

  const applyFormat = (command: string) => {
    document.execCommand(command, false);
    editorRef.current?.focus();
  };

  const handlePaste = () => {
    requestAnimationFrame(() => {
      onConvert();
    });
  };

  const handleInput = () => {
    onConvert();
  };

  return (
    <div className="flex flex-col flex-1 bg-white rounded-2xl shadow-sm border border-ink-200 overflow-hidden min-h-0">
      <div className="flex items-center justify-between p-3 border-b border-ink-100 bg-ink-50/50 shrink-0">
        <div className="flex items-center gap-1">
          <IconButton icon={Bold} onClick={() => applyFormat("bold")} title="Bold (Ctrl+B)" />
          <IconButton icon={Italic} onClick={() => applyFormat("italic")} title="Italic (Ctrl+I)" />
          <div className="w-px h-6 bg-ink-200 mx-2" />
          <IconButton
            icon={List}
            onClick={() => applyFormat("insertUnorderedList")}
            title="Bullet List"
          />
        </div>
        <IconButton
          icon={Trash2}
          onClick={onClear}
          title="Clear editor"
          label="Clear"
          variant="danger"
        />
      </div>

      <div
        ref={editorRef}
        contentEditable
        suppressContentEditableWarning
        onPaste={handlePaste}
        onInput={handleInput}
        className="flex-1 min-h-0 overflow-auto p-4 sm:p-6 outline-none text-ink-800 leading-relaxed scrollbar-thin scrollbar-thumb-ink-300 scrollbar-track-transparent hover:scrollbar-thumb-ink-400 empty:before:content-[attr(data-placeholder)] empty:before:text-ink-400"
        data-placeholder="Paste Word content here..."
        role="textbox"
        aria-label="Content editor"
      />

      <div className="p-4 bg-ink-50/70 border-t border-ink-100 shrink-0">
        <div className="space-y-3 mb-4">
          <ToggleSwitch
            checked={removeLineBreaks}
            onChange={onRemoveLineBreaksChange}
            label="Remove line breaks"
          />
          <ToggleSwitch
            checked={replaceNonAscii}
            onChange={onReplaceNonAsciiChange}
            label="Escape non-ASCII characters"
          />
        </div>

        <button
          onClick={onConvert}
          className="w-full flex items-center justify-center gap-2 bg-ink-950 hover:bg-coral-500 text-white px-6 py-3.5 rounded-xl font-medium transition-all duration-300 group"
        >
          <span>Clean & Convert</span>
        </button>
      </div>
    </div>
  );
});
