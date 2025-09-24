/**
 * Custom Modules
 */
import { logger } from '@/lib/winston';
import { generateNextLink, generatePrevLink } from '@/utils';

/**
 * Models
 */
import Link from '@/models/link';

/**
 * Types
 */
import type { Request, Response } from 'express';
import type { LinkField, RequestQuery } from '@/types';
import type { SortOrder } from 'mongoose';

const getMyLinks = async (req: Request, res: Response): Promise<void> => {
  try {
    const userId = req.userId;

    const {
      search = '',
      sortby = 'createdAt_desc',
      offset = 0,
      limit = 100,
    } = req.query as RequestQuery;

    // Regex for search in db
    const searchRegex = new RegExp(`\\b${search}`, 'gi');

    // Split sortby into field and order (e.g., createdAt_desc => ['createdAt', 'desc'])
    const [sortField, sortOrder] = (sortby as string).split('_') as [
      LinkField,
      SortOrder,
    ];

    /**
     * Query the Link collection:
     * - Filter by title using the search regex;
     * - Sort based on the specified field and order;
     * - Apply lean() for better performance by returning plain JS objects;
     */

    const links = await Link.find({
      creator: userId,
    })
      .where('title', searchRegex)
      .sort({ [sortField]: sortOrder })
      .select('-__v')
      .skip(offset)
      .limit(limit)
      .lean()
      .exec();

    // Total count for pagination
    const total = await Link.countDocuments({ creator: userId })
      .where('title', searchRegex)
      .exec();

    // Next link for pagination
    const next = generateNextLink({
      baseUrl: req.baseUrl + req.path,
      search,
      sortby,
      offset: Number(offset),
      limit: Number(limit),
      total,
    });

    const prev = generatePrevLink({
      baseUrl: req.baseUrl + req.path,
      search,
      sortby,
      offset: Number(offset),
      limit: Number(limit),
    });

    res.status(200).json({
      total,
      offset: Number(offset),
      limit: Number(limit),
      next,
      prev,
      links,
    });
  } catch (error) {
    res.status(500).json({
      code: 'InternalServerError',
      message: 'Something went wrong',
    });
    logger.error('Error during get user links', error);
  }
};

export default getMyLinks;
