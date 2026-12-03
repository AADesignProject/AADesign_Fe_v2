// `<` is escaped so no field value can close the script tag.
const JsonLd = ({ data }: { data: unknown }) => (
  <script
    type="application/ld+json"
    dangerouslySetInnerHTML={{
      __html: JSON.stringify(data).replace(/</g, '\u003c'),
    }}
  />
);

export default JsonLd;
