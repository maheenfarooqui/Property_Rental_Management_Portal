import { imageUrl } from "../lib/format.js";

export default function Avatar({ user, size = 40 }) {
  const style = { width: size, height: size, fontSize: size * 0.42 };
  return user.profileImageUrl ? (
    <img src={imageUrl(user.profileImageUrl, size * 2)} alt="" style={style} className="shrink-0 object-cover" />
  ) : (
    <span aria-hidden="true" style={style} className="flex shrink-0 items-center justify-center bg-seafoam font-display text-pine">
      {user.name.charAt(0).toUpperCase()}
    </span>
  );
}
