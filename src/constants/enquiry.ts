// Options in the contact form's "What do you need?" field.
// Link to /contact?service=<id> to preselect one.
export const ENQUIRY_SERVICES = [
    { id: 'eshop', label: 'New e-shop' },
    { id: 'website', label: 'New website' },
    { id: 'redesign', label: 'Redesign or migration' },
    { id: 'ads', label: 'Paid ads (Google, Meta, TikTok)' },
    { id: 'email', label: 'Email marketing' },
    { id: 'retainer', label: 'Monthly retainer or ongoing support' },
    { id: 'other', label: 'Something else' },
] as const
