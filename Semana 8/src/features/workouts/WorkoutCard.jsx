import Button from '../../components/ui/Button.jsx';
import GlassCard from '../../components/ui/GlassCard.jsx';
import Icon from '../../components/ui/Icon.jsx';
export default function WorkoutCard({
  item,
  onSelect
}) {
  return <GlassCard className="fp-workout-card" data-cy="workout-card">
      <div className="fp-workout-card-media">
        <img src={item.image} alt="" loading="lazy" />
        <span className="fp-image-tag" data-category={item.category}>{item.category}</span>
      </div>
      <div className="fp-workout-card-copy">
        <h3 id={`catalog-title-${item.id}`}>{item.title}</h3>
        <p className="fp-meta"><Icon name="clock" /> {item.duration} min · {item.level}</p>
        <Button
          data-cy={`detail-${item.id}`}
          aria-describedby={`catalog-title-${item.id}`}
          onClick={() => onSelect(item.id)}
        >Ver detalles <Icon name="arrow" /></Button>
      </div>
    </GlassCard>;
}
