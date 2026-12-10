/**
 * One action written in one language, before it becomes part of a sentence. `text` starts with a capital
 * letter and has no final punctuation ("Add vodka and lime juice").
 */
export type Clause = {
	text: string;
	/** Where the action happens ("in a shaker"). It leads the sentence the clause starts. */
	location?: string;
	/** The clause starts a new sentence even when it could follow the previous one. */
	breaksSentence?: boolean;
	/** The text is a sentence of its own, written by the author with its punctuation. It is never joined. */
	standalone?: boolean;
};
