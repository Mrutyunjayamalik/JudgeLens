import java.io.*;
import java.util.*;
public class RangeSums {
    public static void main(String[] args) throws Exception {
        BufferedReader in = new BufferedReader(new InputStreamReader(System.in));
        StringTokenizer line = new StringTokenizer(in.readLine());
        int n = Integer.parseInt(line.nextToken()), q = Integer.parseInt(line.nextToken());
        long[] sums = new long[n+1];
        line = new StringTokenizer(in.readLine());
        for(int i=1;i<=n;i++) sums[i]=sums[i-1]+Long.parseLong(line.nextToken());
        StringBuilder out = new StringBuilder();
        while(q-->0) {
            line = new StringTokenizer(in.readLine());
            int l = Integer.parseInt(line.nextToken()), r = Integer.parseInt(line.nextToken());
            out.append(sums[r]-sums[l-1]).append('\n');
        }
        System.out.print(out);
    }
}
