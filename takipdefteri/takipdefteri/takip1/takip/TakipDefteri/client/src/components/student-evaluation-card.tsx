import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { useState } from "react";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

interface StudentEvaluationCardProps {
  student: {
    id: string;
    schoolNumber: string;
    firstName: string;
    lastName: string;
    classId: string;
    totalPlus: number;
    totalMinus: number;
    totalFivePlus: number;
    totalAbsent: number;
    finalScore: number;
    evaluations: any[];
  };
  selectedForDeletion: boolean;
  onSelectionChange: (studentId: string, selected: boolean) => void;
  showTotalView?: boolean;
}

export default function StudentEvaluationCard({ student, selectedForDeletion, onSelectionChange, showTotalView = false }: StudentEvaluationCardProps) {
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();

  const getCurrentWeek = () => {
    const now = new Date();
    const startOfYear = new Date("2025-09-08");
    return Math.max(1, Math.ceil((now.getTime() - startOfYear.getTime()) / (7 * 24 * 60 * 60 * 1000)));
  };

  const getCurrentYear = () => new Date().getFullYear();

  const getCurrentWeekEvaluation = () => {
    const currentWeek = getCurrentWeek();
    const currentYear = getCurrentYear();
    return student.evaluations.find(
      evaluation => evaluation.week === currentWeek && evaluation.year === currentYear
    ) || { plus: 0, minus: 0, fivePlus: 0, absent: 0 };
  };

  const handleEvaluation = async (type: 'plus' | 'minus' | 'fivePlus' | 'absent') => {
    setIsLoading(true);
    try {
      await apiRequest("POST", `/api/students/${student.id}/evaluate`, {
        week: getCurrentWeek(),
        year: getCurrentYear(),
        type: type,
      });

      queryClient.invalidateQueries({ queryKey: ["/api/classes", student.classId, "students"] });

      toast({
        title: "Değerlendirme kaydedildi",
        description: `${student.firstName} ${student.lastName} için ${type} değerlendirmesi`,
      });
    } catch (error) {
      toast({
        title: "Hata",
        description: "Değerlendirme kaydedilirken bir hata oluştu",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const weeklyEval = getCurrentWeekEvaluation();
  const isAbsent = weeklyEval.absent > 0;
  const hasOtherEvaluation = weeklyEval.plus > 0 || weeklyEval.minus > 0 || weeklyEval.fivePlus > 0;
  const hasPlus = weeklyEval.plus > 0;
  const hasMinus = weeklyEval.minus > 0;


  if (showTotalView) {
    return (
      <div className="bg-dark-surface rounded-lg p-3 mb-2" data-testid={`card-student-${student.id}`}>
        <div className="flex items-center gap-3">
          <Checkbox
            checked={selectedForDeletion}
            onCheckedChange={(checked) => onSelectionChange(student.id, !!checked)}
            className="border-gray-600 data-[state=checked]:bg-red-600 data-[state=checked]:border-red-600"
          />

          <div className="text-sm font-mono w-12 text-center">
            {student.schoolNumber}
          </div>

          <div className="flex-1 text-sm font-medium">
            {student.firstName} {student.lastName}
          </div>

          {/* Toplam değerler */}
          <div className="flex gap-2 text-xs">
            <span className="text-green-400">+{student.totalPlus}</span>
            <span className="text-red-400">-{student.totalMinus}</span>
            <span className="text-orange-400">5+{student.totalFivePlus}</span>
            <span className="text-blue-400">G{student.totalAbsent}</span>
          </div>

          <div className="text-sm font-bold w-12 text-center">
            <span>{student.finalScore}</span>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-dark-surface rounded-lg p-3 mb-2" data-testid={`card-student-${student.id}`}>
      {/* Single row layout: checkbox, school number, name, buttons */}
      <div className="flex items-center gap-3">
        {/* Delete checkbox */}
        <Checkbox
          checked={selectedForDeletion}
          onCheckedChange={(checked) => onSelectionChange(student.id, !!checked)}
          className="border-gray-600 data-[state=checked]:bg-red-600 data-[state=checked]:border-red-600"
          data-testid={`checkbox-delete-${student.id}`}
        />

        {/* School number */}
        <div className="text-sm font-mono w-12 text-center" data-testid={`text-student-number-${student.id}`}>
          {student.schoolNumber}
        </div>

        {/* Student name */}
        <div className="flex-1 text-sm font-medium" data-testid={`text-student-name-${student.id}`}>
          {student.firstName} {student.lastName}
        </div>

        {/* Evaluation buttons - smaller size */}
        <div className="flex gap-1">
          <Button
            onClick={() => handleEvaluation('plus')}
            disabled={isLoading || isAbsent || hasPlus || hasMinus}
            className="evaluation-btn btn-success px-2 py-1 text-xs h-7 w-8"
            data-testid={`button-plus-${student.id}`}
          >
            +
          </Button>
          <Button
            onClick={() => handleEvaluation('minus')}
            disabled={isLoading || isAbsent || hasMinus || hasPlus}
            className="evaluation-btn btn-error px-2 py-1 text-xs h-7 w-8"
            data-testid={`button-minus-${student.id}`}
          >
            -
          </Button>
          <Button
            onClick={() => handleEvaluation('fivePlus')}
            disabled={isLoading || isAbsent}
            className="evaluation-btn btn-warning px-2 py-1 text-xs h-7 w-10"
            data-testid={`button-five-plus-${student.id}`}
          >
            5+
          </Button>
          <Button
            onClick={() => handleEvaluation('absent')}
            disabled={isLoading || hasOtherEvaluation}
            className="evaluation-btn btn-info px-2 py-1 text-xs h-7 w-8"
            data-testid={`button-absent-${student.id}`}
          >
            G
          </Button>
        </div>

        {/* Final score */}
        <div className="text-sm font-bold w-12 text-center">
          <span data-testid={`text-final-score-${student.id}`}>{student.finalScore}</span>
        </div>
      </div>
    </div>
  );
}