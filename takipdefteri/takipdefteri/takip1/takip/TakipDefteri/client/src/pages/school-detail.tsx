
import { useQuery } from "@tanstack/react-query";
import { useRoute, Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ArrowLeft, Plus, Trash2 } from "lucide-react";
import { useState } from "react";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

interface ClassWithCount {
  id: string;
  name: string;
  studentCount: number;
  schoolId: string | null;
  createdAt: Date | null;
}

interface School {
  id: string;
  name: string;
  createdAt: Date;
}

export default function SchoolDetail() {
  const [, params] = useRoute("/school/:id");
  const schoolId = params?.id;
  const [className, setClassName] = useState("");
  const [isAdding, setIsAdding] = useState(false);
  const { toast } = useToast();

  const { data: school, isLoading: schoolLoading } = useQuery<School>({
    queryKey: ["/api/schools", schoolId],
    enabled: !!schoolId,
  });

  const { data: classes = [], isLoading: classesLoading } = useQuery({
    queryKey: ["/api/classes"],
  });

  const schoolClasses = classes.filter((classItem: ClassWithCount) => classItem.schoolId === schoolId);

  const handleAddClass = async () => {
    if (!className.trim()) return;
    
    setIsAdding(true);
    try {
      await apiRequest("POST", "/api/classes", { 
        name: className.trim(),
        schoolId: schoolId
      });
      queryClient.invalidateQueries({ queryKey: ["/api/classes"] });
      setClassName("");
    } catch (error) {
      console.error("Error adding class:", error);
    } finally {
      setIsAdding(false);
    }
  };

  const handleDeleteClass = async (classId: string) => {
    try {
      await apiRequest("DELETE", `/api/classes/${classId}`);
      queryClient.invalidateQueries({ queryKey: ["/api/classes"] });
    } catch (error) {
      console.error("Error deleting class:", error);
    }
  };

  if (schoolLoading || classesLoading) {
    return (
      <div className="min-h-screen bg-dark-bg text-white flex items-center justify-center">
        <div className="text-center">Yükleniyor...</div>
      </div>
    );
  }

  if (!school) {
    return (
      <div className="min-h-screen bg-dark-bg text-white flex items-center justify-center">
        <div className="text-center">Okul bulunamadı</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-dark-bg text-white">
      <header className="bg-dark-surface p-4 flex items-center">
        <Link href="/">
          <Button
            variant="ghost"
            size="icon"
            className="mr-4 rounded-full hover:bg-dark-surface-2"
          >
            <ArrowLeft className="h-5 w-5" />
          </Button>
        </Link>
        <div>
          <h1 className="text-xl font-bold">{school.name}</h1>
          <p className="text-sm text-gray-400">{schoolClasses.length} sınıf</p>
        </div>
      </header>

      <div className="p-4 space-y-4">
        {/* Sınıf ekleme kutusu */}
        <div className="bg-dark-surface rounded-lg p-4">
          <h3 className="text-lg font-semibold mb-3">Yeni Sınıf Ekle</h3>
          <div className="flex gap-3">
            <Input
              value={className}
              onChange={(e) => setClassName(e.target.value)}
              placeholder="Sınıf ismi girin (örn: 5/A)"
              className="flex-1 bg-dark-surface-2 border-gray-600 text-white"
              onKeyPress={(e) => e.key === 'Enter' && handleAddClass()}
            />
            <Button
              onClick={handleAddClass}
              disabled={!className.trim() || isAdding}
              className="btn-success px-6"
            >
              {isAdding ? "Ekleniyor..." : "Ekle"}
            </Button>
          </div>
        </div>

        {/* Sınıflar listesi */}
        <div className="space-y-3">
          {schoolClasses.length > 0 ? (
            schoolClasses.map((classItem: ClassWithCount) => (
              <div
                key={classItem.id}
                className="bg-dark-surface rounded-lg p-4 flex justify-between items-center"
              >
                <div>
                  <h4 className="font-medium text-lg">{classItem.name}</h4>
                  <p className="text-gray-400 text-sm">{classItem.studentCount} öğrenci</p>
                </div>
                <div className="flex space-x-2">
                  <Link href={`/class/${classItem.id}`}>
                    <Button size="sm" className="btn-success">
                      Giriş
                    </Button>
                  </Link>
                  <Button
                    size="sm"
                    className="btn-error p-2"
                    onClick={() => handleDeleteClass(classItem.id)}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            ))
          ) : (
            <div className="text-center py-12 text-gray-400">
              <p>Bu okula henüz sınıf eklenmemiş</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
