import './globals.css';

export const metadata = {
  title: 'Music Factory',
  description: 'AI-Powered Creative Studio',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
