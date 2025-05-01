export class UserInviteToOrgEvent {
    constructor(public readonly email: string, public readonly token: string, public readonly organizationName: string) {}
}

export class UserChangePasswordEvent {
    constructor(public readonly email: string, public readonly first_name: string, public readonly token: string) {}
}
