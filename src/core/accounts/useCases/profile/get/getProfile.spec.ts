import { beforeEach, describe, expect, it } from 'vitest';
import { Types } from 'mongoose';
import { IdentityProviders } from '@/core/accounts/constants/identity.constants';
import { createUserFactory } from '@/core/accounts/factories/user.factories';
import { ICredentialsRepository } from '@/core/accounts/repositories/ICredentials.repository';
import { IIdentitiesRepository } from '@/core/accounts/repositories/IIdentities.repository';
import { IUsersRepository } from '@/core/accounts/repositories/IUsers.repository';
import { CredentialsRepositoryInMemory } from '@/core/accounts/repositories/inMemory/Credentials.repository';
import { IdentitiesRepositoryInMemory } from '@/core/accounts/repositories/inMemory/Identities.repository';
import { UsersRepositoryInMemory } from '@/core/accounts/repositories/inMemory/Users.repository';
import { NotFoundError } from '@/shared/error/error.lib';
import { GetProfileService } from './GetProfile.service';

let usersRepository: IUsersRepository;
let credentialsRepository: ICredentialsRepository;
let identitiesRepository: IIdentitiesRepository;
let service: GetProfileService;

const userData = createUserFactory();

describe('Get Profile', () => {
	beforeEach(() => {
		usersRepository = new UsersRepositoryInMemory();
		credentialsRepository = new CredentialsRepositoryInMemory();
		identitiesRepository = new IdentitiesRepositoryInMemory();
		service = new GetProfileService(usersRepository, credentialsRepository, identitiesRepository);
	});

	it('returns a provider-only profile without exposing identity details', async () => {
		const user = await usersRepository.create(userData);
		await identitiesRepository.create({
			userId: user.id,
			provider: IdentityProviders.google,
			providerSubject: 'google-sub',
		});

		const result = await service.execute({ id: user.id });

		expect(result.authenticationMethods).toEqual({
			password: { enabled: false, removable: false },
			providers: [IdentityProviders.google],
			disconnectableProviders: [],
		});
		expect(result).not.toHaveProperty('passwordHash');
		expect(result).not.toHaveProperty('providerSubject');
		expect(result).not.toHaveProperty('sessionVersion');
	});

	it('reports both password and Google for a hybrid account', async () => {
		const user = await usersRepository.create(userData);
		await credentialsRepository.create({ userId: user.id, passwordHash: 'hash' });
		await identitiesRepository.create({
			userId: user.id,
			provider: IdentityProviders.google,
			providerSubject: 'google-sub',
		});

		const result = await service.execute({ id: user.id });

		expect(result.authenticationMethods).toEqual({
			password: { enabled: true, removable: true },
			providers: [IdentityProviders.google],
			disconnectableProviders: [IdentityProviders.google],
		});
	});

	it('reports a password-only account as having nothing to remove', async () => {
		const user = await usersRepository.create(userData);
		await credentialsRepository.create({ userId: user.id, passwordHash: 'hash' });

		const result = await service.execute({ id: user.id });

		expect(result.authenticationMethods).toEqual({
			password: { enabled: true, removable: false },
			providers: [],
			disconnectableProviders: [],
		});
	});

	it('rejects a nonexistent profile', async () => {
		await expect(service.execute({ id: new Types.ObjectId().toString() })).rejects.toBeInstanceOf(NotFoundError);
	});
});
