import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { GitBranch, Search, FolderGit2 } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import type { GitHubRepo, GitHubBranch } from "@shared/schema";

interface RepositorySelectorProps {
  onRepositoryChange: (owner: string, repo: string) => void;
  onBranchChange: (branch: string) => void;
  selectedRepo?: { owner: string; name: string };
  selectedBranch?: string;
}

export function RepositorySelector({
  onRepositoryChange,
  onBranchChange,
  selectedRepo,
  selectedBranch,
}: RepositorySelectorProps) {
  const [searchTerm, setSearchTerm] = useState("");

  const { data: repositories, isLoading: loadingRepos } = useQuery<GitHubRepo[]>({
    queryKey: ["/api/repos"],
  });

  const { data: branches, isLoading: loadingBranches } = useQuery<GitHubBranch[]>({
    queryKey: ["/api/repos", selectedRepo?.owner, selectedRepo?.name, "branches"],
    enabled: !!selectedRepo,
  });

  const filteredRepos = repositories?.filter((repo) =>
    repo.full_name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <Card data-testid="card-repository-selector">
      <CardHeader className="space-y-1 pb-4">
        <CardTitle className="flex items-center gap-2 text-lg">
          <FolderGit2 className="h-5 w-5 text-primary" />
          Repository Settings
        </CardTitle>
        <CardDescription>
          Select the repository and branch for automated commits
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="repo-search">Repository</Label>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              id="repo-search"
              placeholder="Search repositories..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-9"
              data-testid="input-repo-search"
            />
          </div>
        </div>

        <div className="space-y-2">
          <Label htmlFor="repository">Select Repository</Label>
          <Select
            value={selectedRepo ? `${selectedRepo.owner}/${selectedRepo.name}` : ""}
            onValueChange={(value) => {
              const [owner, ...nameParts] = value.split("/");
              const name = nameParts.join("/");
              onRepositoryChange(owner, name);
            }}
            disabled={loadingRepos}
          >
            <SelectTrigger id="repository" data-testid="select-repository">
              <SelectValue placeholder={loadingRepos ? "Loading repositories..." : "Choose a repository"} />
            </SelectTrigger>
            <SelectContent>
              {filteredRepos?.length === 0 && (
                <div className="px-2 py-6 text-center text-sm text-muted-foreground">
                  No repositories found
                </div>
              )}
              {filteredRepos?.map((repo) => (
                <SelectItem 
                  key={repo.id} 
                  value={repo.full_name}
                  data-testid={`select-item-repo-${repo.full_name}`}
                >
                  <div className="flex items-center gap-2">
                    <span className="font-medium">{repo.full_name}</span>
                    {repo.private && (
                      <span className="text-xs text-muted-foreground">(Private)</span>
                    )}
                  </div>
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {selectedRepo && (
          <div className="space-y-2">
            <Label htmlFor="branch" className="flex items-center gap-1.5">
              <GitBranch className="h-4 w-4" />
              Branch
            </Label>
            <Select
              value={selectedBranch || ""}
              onValueChange={onBranchChange}
              disabled={loadingBranches}
            >
              <SelectTrigger id="branch" data-testid="select-branch">
                <SelectValue placeholder={loadingBranches ? "Loading branches..." : "Choose a branch"} />
              </SelectTrigger>
              <SelectContent>
                {branches?.map((branch) => (
                  <SelectItem 
                    key={branch.name} 
                    value={branch.name}
                    data-testid={`select-item-branch-${branch.name}`}
                  >
                    <div className="flex items-center gap-2">
                      <span>{branch.name}</span>
                      {branch.protected && (
                        <span className="text-xs text-muted-foreground">(Protected)</span>
                      )}
                    </div>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
