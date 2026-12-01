import { render, screen } from '@testing-library/react';
import App from './App';
import { contentData } from './contentData';

test('renders a row for each content section', () => {
  render(<App />);
  for (const content of contentData) {
    expect(screen.getByText(content.title)).toBeInTheDocument();
  }
});

test('renders the Markdown bodies as HTML', () => {
  render(<App />);
  expect(screen.getByRole('link', { name: 'GitHub' })).toHaveAttribute(
    'href',
    'https://github.com/bzarras',
  );
});
