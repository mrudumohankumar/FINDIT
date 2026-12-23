import { Link } from 'react-router-dom';
import { MapPin, CalendarDays } from 'lucide-react';
import { imageUrl } from '../api';
export default function ItemCard({item}) {
 return <Link className="item-card" to={`/item/${item._id}`}>
  {item.imageUrl ? <img className="item-image" src={imageUrl(item.imageUrl)} alt={item.title}/> : <div className="image-placeholder">FINDIT</div>}
  <div className="card-content"><span className={`badge ${item.type}`}>{item.type}</span><h3>{item.title}</h3><p>{item.description}</p><div className="meta"><span><MapPin size={14}/>{item.location}</span><span><CalendarDays size={14}/>{new Date(item.date).toLocaleDateString()}</span></div></div>
 </Link>;
}
