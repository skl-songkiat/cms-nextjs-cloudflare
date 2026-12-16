export class Slug {

    private constructor(private readonly value: string){}
    
    static create(raw: string): Slug {
        const normalized = raw.trim()
        .toLowerCase()
        .replace(/[^a-z0-9-\s]/g, '')
        .replace(/\s+/g, '-')
        .replace(/-+/g, '-')
        .replace(/^-|-$/g, '');

        if (normalized.length < 3 || normalized.length > 200) {
            throw new Error('INVALID_SLUG: Slug must be between 3 and 200 URL-safe characters.');
        }

        return new Slug(normalized);
    }
    
    getValue(): string {
        return this.value;
    }
}