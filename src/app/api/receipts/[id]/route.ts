import { AuthGuardError, requireHouseholdMember } from "@/lib/auth-guard";
import { prisma } from "@/lib/prisma";

export async function GET(_: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { householdId } = await requireHouseholdMember();
    const { id } = await params;
    const receipt = await prisma.receipt.findFirst({
      where: { expenseId: id, expense: { householdId } },
      select: { image: true },
    });
    if (!receipt) return new Response(null, { status: 404 });
    return new Response(new Uint8Array(receipt.image), { headers: {
      "Content-Type": "image/webp",
      "Content-Disposition": 'inline; filename="receipt.webp"',
      "Cache-Control": "private, no-store",
      "X-Content-Type-Options": "nosniff",
      "Cross-Origin-Resource-Policy": "same-origin",
    } });
  } catch (error) {
    if (error instanceof AuthGuardError) return new Response(null, { status: error.status });
    throw error;
  }
}
