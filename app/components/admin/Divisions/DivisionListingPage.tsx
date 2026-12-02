"use client";

import AdminLoadable from "@/app/components/admin/common/AdminLoadable";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { RiDeleteBinLine, RiEyeLine, RiEyeOffLine } from "react-icons/ri";
import { Plus } from "lucide-react";
import ViewOnSiteButton from "@/app/components/admin/common/ViewOnSiteButton";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";

interface DivisionListItem {
  _id: string;
  slug: string;
  name: string;
  isHidden: boolean;
}

export default function DivisionsListPage() {
  const router = useRouter();
  const [divisions, setDivisions] = useState<DivisionListItem[]>([]);
  const [deleteTarget, setDeleteTarget] = useState<DivisionListItem | null>(
    null,
  );
  const [isDeleting, setIsDeleting] = useState(false);

  const [isLoading, setIsLoading] = useState(true);

  // returns the rows; state is set by the caller once the request settles
  const fetchData = async (): Promise<DivisionListItem[]> => {
    try {
      const res = await fetch("/api/admin/divisions");
      const contentType = res.headers.get("content-type");
      if (!res.ok || !contentType?.includes("application/json")) {
        toast.error("Failed to load divisions");
        return [];
      }
      const { data } = await res.json();
      return data || [];
    } catch (e) {
      console.error(e);
      toast.error("Failed to load divisions");
      return [];
    }
  };

  const toggleHidden = async (e: React.MouseEvent, division: DivisionListItem) => {
    e.stopPropagation();
    try {
      const res = await fetch(`/api/admin/divisions/${division._id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isHidden: !division.isHidden }),
      });
      if (res.ok) {
        setDivisions((prev) =>
          prev.map((d) =>
            d._id === division._id ? { ...d, isHidden: !d.isHidden } : d,
          ),
        );
        toast.success(division.isHidden ? "Division shown" : "Division hidden");
      } else {
        const { message } = await res.json();
        toast.error(message);
      }
    } catch {
      toast.error("Something went wrong");
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setIsDeleting(true);
    try {
      const res = await fetch(`/api/admin/divisions/${deleteTarget._id}`, {
        method: "DELETE",
      });
      if (res.ok) {
        setDivisions((prev) => prev.filter((d) => d._id !== deleteTarget._id));
        toast.success("Division deleted");
        setDeleteTarget(null);
      } else {
        const { message } = await res.json();
        toast.error(message);
      }
    } catch {
      toast.error("Something went wrong");
    } finally {
      setIsDeleting(false);
    }
  };

  useEffect(() => {
    fetchData().then((rows) => {
      setDivisions(rows);
      setIsLoading(false);
    });
  }, []);

  return (
    <AdminLoadable loading={isLoading}>
    <div className="flex flex-col gap-5">
      <div className="overflow-hidden rounded-2xl border border-black/[0.08] bg-white shadow-[0_1px_2px_rgba(0,0,0,0.04),0_10px_30px_-16px_rgba(0,0,0,0.14)]">
        <div className="flex items-center justify-between gap-3 border-b border-black/[0.07] px-6 py-4">
          <div className="flex items-center gap-2">
            <h2 className="font-tasa text-[16px] font-semibold text-secondary">Divisions</h2>
            <span className="rounded-full bg-black/[0.05] px-2 py-0.5 text-[11px] font-semibold text-secondary/60">
              {divisions.length}
            </span>
          </div>
          <Button
            type="button"
            addItem
            onClick={() => router.push("/4bm-4dm1n/divisions/new")}
          >
            <Plus className="h-4 w-4" />
            Add division
          </Button>
        </div>
        <div className="flex flex-col gap-3 p-6">
          {divisions.length === 0 && (
            <p className="rounded-xl border border-dashed border-black/10 bg-[#FAFAF9] px-4 py-8 text-center text-[13px] text-secondary/45">
              No divisions added yet.
            </p>
          )}
          {divisions.map((division) => (
            <div
              key={division._id}
              className="group flex cursor-pointer items-center justify-between gap-4 rounded-xl border border-black/[0.08] bg-white px-4 py-3.5 transition-all hover:border-primary/30 hover:bg-primary/[0.02] hover:shadow-[0_8px_20px_-14px_rgba(0,0,0,0.3)]"
              onClick={() => router.push(`/4bm-4dm1n/divisions/${division._id}`)}
            >
              <div className="flex min-w-0 flex-col gap-1">
                <div className="flex items-center gap-2">
                  <span className="truncate text-sm font-medium text-secondary">
                    {division.name || "Untitled Division"}
                  </span>
                  {division.isHidden && (
                    <span className="shrink-0 rounded border border-red-300 px-1.5 py-0.5 text-[10px] font-semibold uppercase text-red-500">
                      Hidden
                    </span>
                  )}
                </div>
                {division.slug && (
                  <span className="truncate text-xs text-black/40">/{division.slug}</span>
                )}
              </div>
              <div className="flex shrink-0 items-center gap-2">
                <ViewOnSiteButton
                  href={division.slug ? `/division/${division.slug}` : null}
                  isHidden={division.isHidden}
                  size={18}
                />
                <button
                  type="button"
                  onClick={(e) => toggleHidden(e, division)}
                  title={division.isHidden ? "Show division" : "Hide division"}
                  aria-label={division.isHidden ? "Show division" : "Hide division"}
                  className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg bg-white ring-1 ring-black/10 transition-colors hover:bg-black/[0.04] hover:ring-black/20"
                >
                  {division.isHidden ? (
                    <RiEyeOffLine className="text-gray-500" size={16} />
                  ) : (
                    <RiEyeLine className="text-green-600" size={16} />
                  )}
                </button>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setDeleteTarget(division);
                  }}
                  title="Delete division"
                  aria-label="Delete division"
                  className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg bg-white text-red-500 ring-1 ring-red-200 transition-colors hover:bg-red-600 hover:text-white hover:ring-red-600"
                >
                  <RiDeleteBinLine size={16} />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Delete confirm dialog */}
      <Dialog
        open={!!deleteTarget}
        onOpenChange={(open) => !open && setDeleteTarget(null)}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete Division</DialogTitle>
          </DialogHeader>
          <p className="text-sm text-black/60">
            Are you sure you want to delete{" "}
            <span className="font-semibold font-tasa text-secondary">{deleteTarget?.name}</span>? This
            cannot be undone.
          </p>
          <DialogFooter>
            <Button variant="outline" type="button" onClick={() => setDeleteTarget(null)}>
              No
            </Button>
            <Button
              type="button"
              disabled={isDeleting}
              onClick={confirmDelete}
            >
              {isDeleting ? "Deleting..." : "Yes, Delete"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
    </AdminLoadable>
  );
}