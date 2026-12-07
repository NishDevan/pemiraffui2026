import { NextResponse } from 'next/server';
import { isAdminNpm, verifySessionToken } from '@/lib/auth';
import { db } from '@/prisma/db';

export async function GET(request) {
    const token = request.cookies.get('pemira_session')?.value;
    if (!token) {
        return NextResponse.json(
            { error: 'Akses ditolak. Silakan login sebagai admin.' },
            { status: 401, headers: { 'Cache-Control': 'no-store' } }
        );
    }

    const payload = await verifySessionToken(token);
    if (!payload?.npm) {
        return NextResponse.json(
            { error: 'Sesi tidak valid. Silakan login kembali.' },
            { status: 401, headers: { 'Cache-Control': 'no-store' } }
        );
    }

    if (!isAdminNpm(String(payload.npm))) {
        return NextResponse.json(
            { error: 'Hanya admin yang dapat melihat hasil pemilihan.' },
            { status: 403, headers: { 'Cache-Control': 'no-store' } }
        );
    }

    try {
        // Get data from FPT for counting the voters
        const allDpt = await db.orm.public.Dpt.all();
        const totalDpt = allDpt.length;
        const totalVoted = allDpt.filter((voter) => voter.hasVoted).length;
        const turnoutPercentage = totalDpt > 0 ? ((totalVoted / totalDpt) * 100).toFixed(2) : 0;

        // Participants statistics for every batch
        const turnoutByBatch = {};
        for (const voter of allDpt) {
            if (!turnoutByBatch[voter.batch]) {
                turnoutByBatch[voter.batch] = { total: 0, voted: 0 };
            }

            turnoutByBatch[voter.batch].total += 1;
            if (voter.hasVoted) {
                turnoutByBatch[voter.batch].voted += 1;
            }
        }

        const batchStats = Object.keys(turnoutByBatch)
            .sort()
            .map((batch) => {
                const { total, voted } = turnoutByBatch[batch];
                return {
                    batch,
                    totalDpt: total,
                    totalVoted: voted,
                    percentage: total > 0 ? ((voted / total) * 100).toFixed(2) : 0
                };
            });

        // Get all candidate and their votes
        const candidates = await db.orm.public.Candidate.all();
        const votes = await db.orm.public.Vote.all();

        // Count votes for each candidate
        const resultsByCategory = {};

        // Group candidates by category
        for (const candidate of candidates) {
            if (!resultsByCategory[candidate.category]) {
                resultsByCategory[candidate.category] = {
                    category: candidate.category,
                    totalCategoryVotes: 0,
                    candidates: [],
                };
            }

            // Count votes for this candidate
            const candidateVotes = votes.filter((v) => v.candidateId === candidate.id).length;
            resultsByCategory[candidate.category].totalCategoryVotes += candidateVotes;

            resultsByCategory[candidate.category].candidates.push({
                id: candidate.id,
                orderNumber: candidate.orderNumber,
                candidateName: candidate.candidateName,
                voteCount: candidateVotes,
            });
        }

        // Count percentage for each candidate
        for (const category in resultsByCategory) {
            const group = resultsByCategory[category];
            group.candidates.sort((a, b) => a.orderNumber - b.orderNumber);

            group.candidates = group.candidates.map((cand) => ({
                ...cand,
                percentage:
                    group.totalCategoryVotes > 0
                        ? ((cand.voteCount / group.totalCategoryVotes) * 100).toFixed(2) : 0,
            }));
        }

        return NextResponse.json({
            success: true,
            timestamp: new Date().toISOString(),
            visibility: 'ADMIN_ONLY',
            turnout: {
                totalDpt,
                totalVoted,
                turnoutPercentage: `${turnoutPercentage}%`,
                byBatch: batchStats,
            },
            results: Object.values(resultsByCategory),
        }, {
            headers: { 'Cache-Control': 'no-store' },
        });
    } catch (error) {
        console.error('Results Error:', error);
        return NextResponse.json(
            { error: 'Gagal merekapitulasi hasil suara.' },
            { status: 500, headers: { 'Cache-Control': 'no-store' } }
        );
    }
}