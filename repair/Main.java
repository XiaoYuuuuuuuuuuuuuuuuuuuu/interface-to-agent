public class Main {
    static int countUnclosed(String[] states) {
        // 在这里写下你的代码
    }

    public static void main(String[] args) {
        String[] sample = {
            "OPEN", "CLOSED", "IN_PROGRESS", null, "UNKNOWN"
        };
        System.out.println(countUnclosed(sample));
        System.out.println(countUnclosed(new String[]{}));
        System.out.println(countUnclosed(null));
        System.out.println(countUnclosed(new String[]{"OPEN", "OPEN"}));
    }
}
