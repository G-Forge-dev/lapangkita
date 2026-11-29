const facilityImages: Record<string, string> = {
    'Lapangan Futsal': '/images/futsal.webp',
    'Lapangan Basket': '/images/basket.webp',
    'Ruang Rapat': '/images/meeting.webp',
    Aula: '/images/meeting.webp',
};

export function facilityImage(type: string): string {
    return facilityImages[type] ?? '/images/hero.webp';
}
