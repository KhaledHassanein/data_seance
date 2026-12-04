/** Experimental learning questions; no validated literacy score is calculated. */
export const QUESTIONS = [{id:'q1',correct:'b'},{id:'q2',correct:'a'},{id:'q3',correct:'b'}];
/** Returns whether an answer matches the toy model; unknown questions are incorrect. */
export function isCorrect(id:string,answer:string):boolean { return QUESTIONS.find(q=>q.id===id)?.correct===answer; }
