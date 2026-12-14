export default function MuscleTags({
  muscles
}) {
  return <div className="fp-tag-row">
    {muscles.map(muscle => <span key={muscle} className="fp-tag">{muscle}</span>)}
  </div>;
}
