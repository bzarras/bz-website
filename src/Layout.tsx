import { ContentRow } from './ContentRow';
import type { Content } from './content/Content';

interface LayoutProps {
  contents: Content[];
}

export function Layout({ contents }: LayoutProps) {
  return (
    <div className='font-sans'>
      {contents.map((content) => <ContentRow key={content.title} title={content.title} body={content.body} />)}
    </div>
  )
}
