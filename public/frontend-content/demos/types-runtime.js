export function isCourse(value) {
    return typeof value === 'object' && value !== null
        && 'id' in value && typeof value.id === 'string'
        && 'title' in value && typeof value.title === 'string';
}
export function describe(state) {
    switch (state.kind) {
        case 'loading': return 'Loading';
        case 'success': return String(state.courses.length) + ' courses';
        case 'error': return state.message;
    }
}
