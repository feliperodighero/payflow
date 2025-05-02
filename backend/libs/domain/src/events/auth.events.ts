export class AuthEmailConfirmationEvent {
  constructor(
    public readonly email: string,
    public readonly first_name: string,
    public readonly token: string,
  ) {}
}
