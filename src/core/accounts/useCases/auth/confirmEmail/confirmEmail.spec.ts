import { User } from '@/core/accounts/entities/user.entity';
import { UserStatuses } from '@/core/accounts/constants/user.constants';
import { UsersRepositoryInMemory } from '@/core/accounts/repositories/inMemory/Users.repository';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { BadRequestError, NotFoundError } from '@/shared/error/error.lib';
import { IUsersRepository } from '@/core/accounts/repositories/IUsers.repository';
import { createUserFactory } from '@/core/accounts/factories/user.factories';
import { IDateProvider } from '@/shared/providers/date/IDateProvider';
import { ConfirmEmailService } from './ConfirmEmail.service';
import { ITokensRepository } from '@/core/accounts/repositories/ITokens.repository';
import { DayjsProvider } from '@/shared/providers/date/implementations/Dayjs.provider';
import { ICryptoProvider } from '@/shared/providers/cryptography/ICrypto.provider';
import { NodeCryptoProvider } from '@/shared/providers/cryptography/implementations/NodeCrypto.provider';
import { env } from '@/env';
import { TokenTypes } from '@/core/accounts/constants/token.constants';
import { TokensRepositoryInMemory } from '@/core/accounts/repositories/inMemory/Tokens.repository';
import { Types } from 'mongoose';
import { SessionVersionMarkerStoreInMemory } from '@/core/accounts/stores/inMemory/SessionVersionMarker.store';
import { FakeTransactionManager } from '@/shared/transactions/fakes/FakeTransactionManager';

let cryptoProvider: ICryptoProvider;
let dateProvider: IDateProvider;
let usersRepository: IUsersRepository;
let tokensRepository: ITokensRepository;
let service: ConfirmEmailService;

const { name, surname, email, role } = createUserFactory();

describe('Confirm Email', () => {
	beforeEach(async () => {
		vi.useFakeTimers();

		cryptoProvider = new NodeCryptoProvider();
		dateProvider = new DayjsProvider();
		usersRepository = new UsersRepositoryInMemory();
		tokensRepository = new TokensRepositoryInMemory();
		service = new ConfirmEmailService(
			usersRepository,
			tokensRepository,
			dateProvider,
			cryptoProvider,
			new FakeTransactionManager(),
			new SessionVersionMarkerStoreInMemory(),
		);
	});

	afterEach(() => {
		vi.useRealTimers();
	});

	it('verifies the email and activates the user', async () => {
		const createdUser = await usersRepository.create({
			name,
			surname,
			email,
			role,
			status: UserStatuses['pending'],
		});
		const token = await cryptoProvider.generateToken(env.VERIFICATION_TOKEN_SIZE);
		await tokensRepository.create({
			tokenHash: cryptoProvider.hashToken(token),
			userId: createdUser.id,
			type: TokenTypes['email-verification'],
			expiresAt: dateProvider.addSecondsToCurrentTime(env.VERIFICATION_TOKEN_EXPIRES_IN_SECONDS),
		});

		await service.execute({
			token,
		});

		const verifyUser = (await usersRepository.findById(createdUser.id)) as User;

		expect(verifyUser).not.toBeNull();
		expect(verifyUser.status).toEqual(UserStatuses['active']);
	});

	it('rejects an unknown verification token', async () => {
		await expect(
			service.execute({
				token: 'non-existing-token',
			}),
		).rejects.toBeInstanceOf(NotFoundError);
	});

	it('rejects an expired verification token', async () => {
		const createdUser = await usersRepository.create({
			name,
			surname,
			email,
			role,
			status: UserStatuses['pending'],
		});
		const token = await cryptoProvider.generateToken(env.VERIFICATION_TOKEN_SIZE);
		await tokensRepository.create({
			tokenHash: cryptoProvider.hashToken(token),
			userId: createdUser.id,
			type: TokenTypes['email-verification'],
			expiresAt: dateProvider.addSecondsToCurrentTime(env.VERIFICATION_TOKEN_EXPIRES_IN_SECONDS),
		});

		vi.advanceTimersByTime(env.VERIFICATION_TOKEN_EXPIRES_IN_SECONDS * 1000 + 1);

		await expect(
			service.execute({
				token,
			}),
		).rejects.toBeInstanceOf(BadRequestError);

		const findToken = await tokensRepository.findByTokenHash(cryptoProvider.hashToken(token));

		expect(findToken).toBeNull();
	});

	it('rejects a verification token whose user no longer exists', async () => {
		const token = await cryptoProvider.generateToken(env.VERIFICATION_TOKEN_SIZE);
		const nonexistentUserId = new Types.ObjectId().toString();
		await tokensRepository.create({
			tokenHash: cryptoProvider.hashToken(token),
			userId: nonexistentUserId,
			type: TokenTypes['email-verification'],
			expiresAt: dateProvider.addSecondsToCurrentTime(env.VERIFICATION_TOKEN_EXPIRES_IN_SECONDS),
		});

		await expect(
			service.execute({
				token,
			}),
		).rejects.toBeInstanceOf(NotFoundError);
	});
});
