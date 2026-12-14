import GlassCard from '../../components/ui/GlassCard.jsx';
const tones = ['#c7ff3a', '#36e6ce', '#ba9df4', '#ff9e44', '#aebfc1'];
export default function CategoryDistribution({
  stats
}) {
  return <GlassCard>
      <p className="fp-card-label">Distribución por categoría</p>
      {stats.distribution.map(({
      name,
      count
    }, index) => {
      const percent = stats.completed ? Math.round(count / stats.completed * 100) : 0;
      return <div className="fp-distribution-row" key={name}>
        <span>{name}</span>
        <div className="fp-mini-track"><span style={{
            width: `${percent}%`,
            background: tones[index]
          }} /></div>
        <strong>{percent}%</strong>
      </div>;
    })}
    </GlassCard>;
}
