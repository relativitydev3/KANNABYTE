export const framePath = number =>
    `${import.meta.env.BASE_URL}frames/ezgif-frame-${String(number).padStart(3, '0')}.webp`;
