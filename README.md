# Word2HTML

[https://word2html.netlify.app/](https://word2html.netlify.app/)

A simple web application that converts content from Microsoft Word (and other rich text sources) into clean, semantic HTML. Perfect for developers who need to extract and clean HTML from formatted documents.

## Features

- **Rich Text Editor**: Type or paste content with formatting
- **Automatic Conversion**: Converts HTML automatically on paste
- **Clean Output**: Removes all inline styles, classes, and non-semantic markup
- **Preview Mode**: Toggle between HTML code and rendered preview
- **Formatting Tools**: Bold, italic, and list formatting buttons
- **Customizable Options**:
  - Remove line breaks (br tags)
  - Replace non-ASCII characters with HTML entities
- **URL State**: Preferences are saved to URL for easy sharing

## What Gets Preserved

The converter preserves semantic HTML elements while stripping out all styling:

- Headings (h1-h6)
- Paragraphs (p)
- Lists (ul, ol, li)
- Text formatting (strong, em, b, i, u)
- Links (a with href)
- Tables (table, tr, td, th)
- Quotes (blockquote)
- Code blocks (pre, code)

All CSS styles, classes, IDs, and non-semantic wrapper tags are removed.

## Development

### Prerequisites

- Node.js (v18 or higher)
- npm or yarn

### Installation

```bash
npm install
```

### Running Locally

```bash
npm run dev
```

The app will be available at `http://localhost:5173`

### Building for Production

```bash
npm run build
```

### Tech Stack

- React
- TypeScript
- Vite
- Tailwind CSS
- Lucide React (icons)
