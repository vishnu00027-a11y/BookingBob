/* What both forms check before they send anything (components/Contact.tsx, components/QuickForm.tsx). */

/** a web address, with or without https:// */
export const looksLikeLink = (v: string) => /^(https?:\/\/)?[^\s/$.?#]+\.[^\s]{2,}$/i.test(v)
export const looksLikeEmail = (v: string) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)

export const LINK_ERROR = 'That doesn’t look like a web address. Try something like yourbusiness.com.'
export const EMAIL_ERROR = 'That email looks off. Mind checking it?'
