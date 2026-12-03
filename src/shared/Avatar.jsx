import avatar from '../assets/avatar.png';

export default function Avatar({ width = 44, height = width }) {
  return <img className="pixel-avatar" src={avatar} alt="" style={{ width, height }} />;
}
