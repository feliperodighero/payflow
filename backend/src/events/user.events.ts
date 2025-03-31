export class UserInviteToOrgEvent {
    constructor(public readonly email: string, public readonly token: string, public readonly organizationName: string) {}
}
