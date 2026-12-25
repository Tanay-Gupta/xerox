import Link from 'next/link';
import Art from '@/components/Art';
import { calicoSvg } from '@/lib/art';

export const metadata = { title: 'Page not found' };

export default function NotFound() {
  return (
    <section className="lost">
      <div className="container">
        <Art svg={calicoSvg('lost')} className="lost-cat" />
        <h1 className="page-title" tabIndex={-1}>The cat ate this page.</h1>
        <p className="lede">Or it was never here. The cat isn’t saying.</p>
        <div className="hero-ctas">
          <Link href="/" className="btn btn-coral btn-lg">Go home</Link>
          <Link href="/wall" className="btn btn-lg">See the wall</Link>
        </div>
      </div>
    </section>
  );
}
