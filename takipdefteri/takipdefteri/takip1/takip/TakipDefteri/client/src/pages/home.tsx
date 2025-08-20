
import { useQuery } from "@tanstack/react-query";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Settings, School as SchoolIcon } from "lucide-react";
import { useState } from "react";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

interface School {
  id: string;
  name: string;
  createdAt: Date;
}

export default function Home() {
  const [newSchoolName, setNewSchoolName] = useState("");
  const [isCreatingSchool, setIsCreatingSchool] = useState(false);
  const { toast } = useToast();

  const { data: schools = [], isLoading: schoolsLoading } = useQuery({
    queryKey: ["/api/schools"],
  });

  const handleCreateSchool = async () => {
    if (!newSchoolName.trim()) return;

    console.log("Creating school with name:", newSchoolName.trim());
    setIsCreatingSchool(true);
    
    try {
      const response = await apiRequest("POST", "/api/schools", {
        name: newSchoolName.trim(),
      });
      
      console.log("School creation response:", response);

      queryClient.invalidateQueries({ queryKey: ["/api/schools"] });
      setNewSchoolName("");

      toast({
        title: "Başarılı",
        description: "Okul eklendi",
      });
    } catch (error) {
      console.error("School creation error:", error);
      toast({
        title: "Hata",
        description: `Okul eklenirken bir hata oluştu: ${error.message || "Bilinmeyen hata"}`,
        variant: "destructive",
      });
    } finally {
      setIsCreatingSchool(false);
    }
  };

  if (schoolsLoading) {
    return (
      <div className="min-h-screen bg-dark-bg text-white flex items-center justify-center">
        <div className="text-center">Yükleniyor...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-dark-bg text-white">
      <header className="bg-dark-surface p-4 flex justify-between items-center">
        <h1 className="text-xl font-bold" data-testid="app-title">Öğrenci Takip</h1>
        <Link href="/settings">
          <Button
            variant="ghost"
            size="icon"
            className="rounded-full bg-dark-surface-2 hover:bg-gray-600"
            data-testid="button-settings"
          >
            <Settings className="h-5 w-5" />
          </Button>
        </Link>
      </header>

      <div className="p-4 space-y-4">
        {/* Okul Ekleme Kutusu */}
        <div className="bg-dark-surface rounded-lg p-4">
          <h3 className="text-lg font-semibold mb-3">Yeni Okul Ekle</h3>
          <div className="flex gap-3">
            <Input
              type="text"
              value={newSchoolName}
              onChange={(e) => setNewSchoolName(e.target.value)}
              className="flex-1 bg-dark-surface-2 border-gray-600 text-white focus:ring-primary focus:border-transparent"
              placeholder="Okul adını girin..."
              onKeyPress={(e) => e.key === 'Enter' && handleCreateSchool()}
              data-testid="input-new-school-name"
            />
            <Button
              onClick={handleCreateSchool}
              disabled={!newSchoolName.trim() || isCreatingSchool}
              className="btn-success px-6"
              data-testid="button-create-school"
            >
              {isCreatingSchool ? "Ekleniyor..." : "Ekle"}
            </Button>
          </div>
        </div>

        {schools.length === 0 ? (
          <div className="text-center py-12 text-gray-400">
            <SchoolIcon className="h-12 w-12 mx-auto mb-4 text-gray-500" />
            <p data-testid="text-no-schools">Henüz okul eklenmemiş</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {schools.map((school: School) => (
              <Link key={school.id} href={`/school/${school.id}`}>
                <div className="bg-dark-surface rounded-lg p-6 hover:bg-dark-surface-2 transition-colors cursor-pointer">
                  <div className="flex items-center space-x-3">
                    <SchoolIcon className="h-8 w-8 text-blue-400" />
                    <div>
                      <h3 className="font-semibold text-xl">{school.name}</h3>
                    </div>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
