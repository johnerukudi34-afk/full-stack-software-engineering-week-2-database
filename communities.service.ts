import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { slugify } from '../../common/utils/slugify';
import { UsersService } from '../users/users.service';
import { AddMemberDto } from './dto/add-member.dto';
import { CreateCommunityDto } from './dto/create-community.dto';
import { Community, CommunityDocument } from './schemas/community.schema';
import { Membership, MembershipDocument } from './schemas/membership.schema';

const escapeRegex = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

@Injectable()
export class CommunitiesService {
  constructor(
    @InjectModel(Community.name) private readonly communityModel: Model<CommunityDocument>,
    @InjectModel(Membership.name) private readonly membershipModel: Model<MembershipDocument>,
    private readonly usersService: UsersService,
  ) {}

  findAll(search?: string): Promise<CommunityDocument[]> {
    const filter = search ? { name: { $regex: escapeRegex(search), $options: 'i' } } : {};
    return this.communityModel.find(filter).sort({ createdAt: -1 }).exec();
  }

  async findOne(id: string): Promise<CommunityDocument> {
    const community = await this.communityModel.findById(id).exec();
    if (!community) throw new NotFoundException(`Community ${id} not found`);
    return community;
  }

  async create(dto: CreateCommunityDto): Promise<CommunityDocument> {
    const creator = await this.usersService.findOne(dto.creatorId); // 404 if unknown

    // A duplicate slug surfaces as an E11000 error -> 409 via MongoDuplicateKeyFilter.
    const community = await this.communityModel.create({
      name: dto.name,
      slug: slugify(dto.name),
      description: dto.description,
      type: dto.type,
      createdBy: creator._id,
    });

    try {
      await this.membershipModel.create({
        userId: creator._id,
        communityId: community._id,
        role: 'admin',
      });
    } catch (err) {
      // Standalone MongoDB has no transactions: undo the community so we never
      // leave one behind without an admin.
      await this.communityModel.deleteOne({ _id: community._id });
      throw err;
    }
    return community;
  }

  async addMember(communityId: string, dto: AddMemberDto): Promise<MembershipDocument> {
    const community = await this.findOne(communityId); // 404 if unknown
    const user = await this.usersService.findOne(dto.userId); // 404 if unknown

    // The compound unique index rejects a second membership -> 409.
    return this.membershipModel.create({
      userId: user._id,
      communityId: community._id,
      role: 'member',
    });
  }
}
