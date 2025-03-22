export class AuthEmailConfirmationEvent {
    constructor(public readonly email: string, public readonly token: string) {}
}
