export const AVATARS = [
  { id: 'avatar_hugo_base', label: 'Hugo', emoji: '🧔', group: 'familia' },
  { id: 'avatar_kiara_base', label: 'Kiara', emoji: '👩', group: 'familia' },
  { id: 'avatar_mathi_base', label: 'Mathi', emoji: '⚽', group: 'familia' },
  { id: 'avatar_teo_base', label: 'Teo', emoji: '🥝', group: 'familia' },
  { id: 'avatar_noe_base', label: 'Noe', emoji: '🐼', group: 'familia' },
  { id: 'avatar_alfi_base', label: 'Alfi', emoji: '🐕', group: 'mascotas' },
  { id: 'avatar_max_base', label: 'Max', emoji: '🐾', group: 'mascotas' },
  { id: 'avatar_yaki_base', label: 'Yaki', emoji: '🐩', group: 'mascotas' },
  { id: 'avatar_roxy_base', label: 'Roxy', emoji: '🐶', group: 'mascotas' },
  { id: 'avatar_lio_base', label: 'Lio', emoji: '🐱', group: 'mascotas' },
];

const AVATAR_MAP = new Map(AVATARS.map((item) => [item.id, item]));

export function getAvatarConfig(avatarId) {
  return AVATAR_MAP.get(avatarId) || AVATARS[AVATARS.length - 1];
}

export function getAvatarSrc(avatarId) {
  const baseUrl = import.meta.env.BASE_URL || '/';
  const normalizedBase = baseUrl.endsWith('/') ? baseUrl : `${baseUrl}/`;
  const config = getAvatarConfig(avatarId);
  return `${normalizedBase}assets/avatars/${config.id}.png`;
}
