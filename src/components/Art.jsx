/** Renders one of the SVG strings from src/lib/art.js. Only ever pass our own drawings here. */
export default function Art({ svg, className = '', as: Tag = 'span', ...rest }) {
  return <Tag className={`art${className ? ' ' + className : ''}`} dangerouslySetInnerHTML={{ __html: svg }} {...rest} />;
}
