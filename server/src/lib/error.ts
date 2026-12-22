export class AppResponse extends Error {
    constructor(
        readonly status: number,
        message: string,
        readonly code: string
    ) {
        super(message);
    }
}
