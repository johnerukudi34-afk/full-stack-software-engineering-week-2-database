import { Module } from '@nestjs/common';
import { APP_FILTER } from '@nestjs/core';
import { MongooseModule } from '@nestjs/mongoose';
import { MongoDuplicateKeyFilter } from './common/filters/mongo-duplicate-key.filter';
import { CommunitiesModule } from './core/communities/communities.module';
import { UsersModule } from './core/users/users.module';

@Module({
  imports: [
    MongooseModule.forRootAsync({
      useFactory: () => ({
        uri:
          process.env.MONGODB_URI ??
          'mongodb://127.0.0.1:27017/full-stack-software-engineering',
        serverSelectionTimeoutMS: 5000,
      }),
    }),
    UsersModule,
    CommunitiesModule,
  ],
  providers: [{ provide: APP_FILTER, useClass: MongoDuplicateKeyFilter }],
})
export class AppModule {}
