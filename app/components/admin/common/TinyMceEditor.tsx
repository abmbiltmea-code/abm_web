"use client";

import {
  Dispatch,
  SetStateAction,
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import { Editor } from "@tinymce/tinymce-react";
import { Editor as TinyMCEEditor } from "tinymce";
import "./tinymce-admin-theme.css";

const subscribeNoop = () => () => {};

// Editor body: plain readable text (lists, links and images as the site shows them).
const CONTENT_STYLE = `
  html { scrollbar-width: none; }
  html::-webkit-scrollbar { display: none; }
  body {
    margin: 0;
    padding: 14px 18px;
    font-family: ui-sans-serif, system-ui, -apple-system, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
    font-size: 15px;
    line-height: 1.7;
    color: #333333;
  }
  p { margin: 0 0 12px; }
  h1, h2, h3, h4, h5, h6 { margin: 18px 0 10px; line-height: 1.3; color: #1a1a1a; }
  ul, ol { margin: 0 0 12px; padding-left: 24px; }
  ul { list-style: disc; }
  ol { list-style: decimal; }
  li { margin-bottom: 4px; }
  a { color: #E31E26; }
  img { max-width: 100%; height: auto; border-radius: 8px; }
  table { border-collapse: collapse; }
  td, th { border: 1px solid #e5e5e5; padding: 6px 10px; }
`;

// Loads HTML from outside the editor. The undo history restarts from it, so undo can never
// step back to the empty editor that existed before the content arrived.
function loadContent(editor: TinyMCEEditor, html: string) {
  editor.setContent(html);
  editor.undoManager.clear();
  editor.undoManager.add();
  editor.setDirty(false);
}

async function uploadImage(file: File | Blob, filename = "image.png") {
  const formData = new FormData();
  formData.append("file", file, filename);
  formData.append("fileType", "image");

  const response = await fetch("/api/admin/upload", { method: "POST", body: formData });
  const data = await response.json();
  if (!response.ok) throw new Error(data?.error || "Image upload failed");
  return data.url as string;
}

export default function TinyEditor({
  setNewsContent,
  newsContent,
  isLoading,
  onReady,
}: {
  newsContent?: string;
  setNewsContent: Dispatch<SetStateAction<string>>;
  isLoading?: boolean;
  // called once the editor has initialised, with its normalised HTML (unsaved-changes baseline)
  onReady?: (content: string) => void;
}) {
  const editorRef = useRef<TinyMCEEditor | null>(null);
  const [isUploadingImage, setIsUploadingImage] = useState(false);
  const [editorReady, setEditorReady] = useState(false);
  // true only in the browser, without a setState-in-effect round trip
  const mounted = useSyncExternalStore(
    subscribeNoop,
    () => true,
    () => false,
  );

  // Cursor fix: the editor's starting HTML is fixed at mount. Feeding the live value back
  // as initialValue makes tinymce-react reset the content (and the caret) on every keystroke.
  const [initialValue] = useState(() => newsContent ?? "");
  // last HTML the editor and the parent agree on; lets external changes (data loaded after
  // mount, a form reset) be told apart from the editor's own edits echoing back
  const knownContent = useRef(newsContent ?? "");
  const latestContent = useRef(newsContent ?? "");
  // set while content is pushed in from outside, so that sync is not reported as an edit
  const syncing = useRef(false);
  const setContentRef = useRef(setNewsContent);
  const onReadyRef = useRef(onReady);

  useEffect(() => {
    setContentRef.current = setNewsContent;
    onReadyRef.current = onReady;
  });

  useEffect(() => {
    const value = newsContent ?? "";
    latestContent.current = value;
    const editor = editorRef.current;
    if (!editor || value === knownContent.current) return;
    syncing.current = true;
    loadContent(editor, value);
    syncing.current = false;
    knownContent.current = value;
  }, [newsContent]);

  // Stable config: built once, so re-renders never touch the editor instance.
  const init = useMemo(() => {
    const withUploadFeedback = async <T,>(fn: () => Promise<T>) => {
      const editor = editorRef.current;
      let notification: { close: () => void } | null = null;
      try {
        setIsUploadingImage(true);
        notification =
          editor?.notificationManager.open({
            text: "Uploading image...",
            type: "info",
            timeout: 0,
          }) ?? null;
        const result = await fn();
        editorRef.current?.notificationManager.open({
          text: "Image uploaded",
          type: "success",
          timeout: 2000,
        });
        return result;
      } catch (error) {
        console.error("TinyMCE image upload error:", error);
        editorRef.current?.notificationManager.open({
          text: "Image upload failed",
          type: "error",
          timeout: 3000,
        });
        throw error;
      } finally {
        setIsUploadingImage(false);
        notification?.close();
      }
    };

    return {
      height: 460,
      menubar: false,
      branding: false,
      promotion: false,
      elementpath: false,
      resize: true,
      theme: "silver",
      skin: "oxide",
      toolbar_mode: "sliding" as const,
      toolbar_sticky: false,
      image_title: true,
      automatic_uploads: false,
      file_picker_types: "image",
      paste_data_images: true,
      // keep URLs exactly as entered (no rewriting to relative paths)
      convert_urls: false,
      link_default_target: "_blank",
      link_assume_external_targets: true,
      block_formats:
        "Paragraph=p; Heading 2=h2; Heading 3=h3; Heading 4=h4; Heading 5=h5",
      content_style: CONTENT_STYLE,

      // Must be this callback, not the onInit prop: tinymce-react resets the editor to
      // initialValue after onInit fires, which would wipe content loaded there.
      init_instance_callback: (editor: TinyMCEEditor) => {
        editorRef.current = editor;
        setEditorReady(true);

        // content that arrived between mount and init (async page data)
        if (latestContent.current !== initialValue) {
          syncing.current = true;
          loadContent(editor, latestContent.current);
          syncing.current = false;
          knownContent.current = latestContent.current;
        }

        // Pages tracking unsaved edits against separate state take the editor's normalised
        // HTML as both value and baseline. Form-bound editors are left untouched, so opening
        // a page never reads as an edit.
        if (onReadyRef.current) {
          const ready = editor.getContent();
          knownContent.current = ready;
          setContentRef.current(ready);
          onReadyRef.current(ready);
        }
      },

      plugins: [
        "advlist",
        "autolink",
        "lists",
        "link",
        "image",
        "charmap",
        "preview",
        "anchor",
        "searchreplace",
        "visualblocks",
        "code",
        "fullscreen",
        "insertdatetime",
        "media",
        "table",
        "help",
        "wordcount",
      ],

      toolbar:
        "undo redo | blocks | bold italic underline forecolor | " +
        "alignleft aligncenter alignright alignjustify | bullist numlist outdent indent | " +
        "link image | removeformat | code fullscreen",

      // toolbar image picker
      file_picker_callback: (cb: (url: string, meta?: { title?: string }) => void) => {
        const input = document.createElement("input");
        input.setAttribute("type", "file");
        input.setAttribute("accept", "image/*");

        input.addEventListener("change", async () => {
          const file = input.files?.[0];
          if (!file) return;
          try {
            const uploadedUrl = await withUploadFeedback(() => uploadImage(file, file.name));
            cb(uploadedUrl, { title: file.name });
          } catch {
            // error notification already shown
          }
        });

        input.click();
      },

      // drag-and-drop and pasted images
      images_upload_handler: (blobInfo: { blob: () => Blob; filename: () => string }) =>
        withUploadFeedback(() => uploadImage(blobInfo.blob(), blobInfo.filename())),
    };
  }, [initialValue]);

  if (!mounted || isLoading) {
    return <EditorPlaceholder />;
  }

  return (
    <div className="abm-tiny relative">
      {!editorReady && (
        <div className="absolute inset-0 z-10">
          <EditorPlaceholder />
        </div>
      )}
      <Editor
        apiKey={process.env.NEXT_PUBLIC_TINY_MCE_KEY}
        initialValue={initialValue}
        onEditorChange={(content) => {
          if (syncing.current || content === knownContent.current) return;
          knownContent.current = content;
          setContentRef.current(content);
        }}
        init={init}
      />
      {isUploadingImage && (
        <div className="fixed inset-0 z-[110] flex items-center justify-center bg-black/30 backdrop-blur-[2px]">
          <div className="flex items-center gap-3 rounded-2xl bg-white px-5 py-4 shadow-xl">
            <span className="h-5 w-5 animate-spin rounded-full border-2 border-black/10 border-t-primary" />
            <p className="text-sm font-medium text-secondary">Uploading image…</p>
          </div>
        </div>
      )}
    </div>
  );
}

function EditorPlaceholder() {
  return (
    <div className="flex h-[460px] w-full flex-col items-center justify-center gap-3 rounded-xl border border-black/10 bg-[#FAFAF9]">
      <span className="h-8 w-8 animate-spin rounded-full border-[3px] border-black/[0.08] border-t-primary" />
      <p className="text-[13px] text-secondary/60">Loading editor…</p>
    </div>
  );
}
