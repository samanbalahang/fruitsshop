"use client";

import { useState } from "react";
import { CKEditor } from "@ckeditor/ckeditor5-react";
import {
  Alignment,
  Autoformat,
  AutoLink,
  BlockQuote,
  Bold,
  ClassicEditor,
  Essentials,
  Heading,
  HorizontalLine,
  Image,
  ImageCaption,
  ImageResize,
  ImageStyle,
  ImageToolbar,
  ImageUpload,
  Indent,
  IndentBlock,
  Italic,
  Link,
  List,
  Paragraph,
  PasteFromOffice,
  SimpleUploadAdapter,
  Strikethrough,
  Table,
  TableToolbar,
  Underline,
  type EditorConfig,
} from "ckeditor5";
import "ckeditor5/ckeditor5.css";

export default function RichEditor({
  initialValue,
  dir,
  lang,
  onChange,
}: {
  initialValue: string;
  dir: "rtl" | "ltr";
  lang: string;
  onChange: (html: string) => void;
}) {
  // داده اولیه فقط یک بار خوانده می‌شود؛ بعد از آن ویرایشگر خودش منبع حقیقت است
  const [initial] = useState(initialValue);

  const [config] = useState<EditorConfig>(() => ({
    // 'GPL' یعنی استفاده با شرایط متن‌باز؛ بخش «لایسنس» انتهای آموزش را ببینید
    licenseKey: "GPL",
    plugins: [
      Alignment,
      Autoformat,
      AutoLink,
      BlockQuote,
      Bold,
      Essentials,
      Heading,
      HorizontalLine,
      Image,
      ImageCaption,
      ImageResize,
      ImageStyle,
      ImageToolbar,
      ImageUpload,
      Indent,
      IndentBlock,
      Italic,
      Link,
      List,
      Paragraph,
      PasteFromOffice,
      SimpleUploadAdapter,
      Strikethrough,
      Table,
      TableToolbar,
      Underline,
    ],
    toolbar: {
      items: [
        "undo",
        "redo",
        "|",
        "heading",
        "|",
        "bold",
        "italic",
        "underline",
        "strikethrough",
        "|",
        "link",
        "uploadImage",
        "insertTable",
        "blockQuote",
        "horizontalLine",
        "|",
        "bulletedList",
        "numberedList",
        "outdent",
        "indent",
        "|",
        "alignment",
      ],
    },
    heading: {
      options: [
        { model: "paragraph", title: "Paragraph", class: "ck-heading_paragraph" },
        { model: "heading2", view: "h2", title: "Heading 2", class: "ck-heading_heading2" },
        { model: "heading3", view: "h3", title: "Heading 3", class: "ck-heading_heading3" },
        { model: "heading4", view: "h4", title: "Heading 4", class: "ck-heading_heading4" },
      ],
    },
    image: {
      toolbar: [
        "toggleImageCaption",
        "imageTextAlternative",
        "|",
        "imageStyle:inline",
        "imageStyle:block",
        "|",
        "resizeImage",
      ],
    },
    table: {
      contentToolbar: ["tableColumn", "tableRow", "mergeTableCells"],
    },
    link: { defaultProtocol: "https://" },
    language: { ui: "en", content: lang },
    // آپلود تصویر روی سرور خودمان (همان مسیر ImagePicker)
    simpleUpload: {
      uploadUrl: "/api/admin/upload",
      withCredentials: true,
    },
  }));

  return (
    <CKEditor
      editor={ClassicEditor}
      data={initial}
      config={config}
      onReady={(editor) => {
        // جهت متن را از تنظیم «زبان‌ها» می‌گیریم (نه حدس از روی کد زبان)
        editor.editing.view.change((writer) => {
          const root = editor.editing.view.document.getRoot();
          if (root) writer.setAttribute("dir", dir, root);
        });
      }}
      onChange={(_event, editor) => onChange(editor.getData())}
    />
  );
}
