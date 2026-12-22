import java.io.*;
import java.util.*;
public class Roads {
    static int[] parent;
    static int find(int i) {
        if (parent[i] < 0) return i;
        return parent[i] = find(parent[i]);
    }
    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        StringTokenizer t = new StringTokenizer(br.readLine());
        int n = Integer.parseInt(t.nextToken()), m = Integer.parseInt(t.nextToken());
        parent = new int[n+1];
        Arrays.fill(parent,-1);
        int largest=1;
        StringBuilder answer = new StringBuilder();
        for(int i=0;i<m;i++) {
            t = new StringTokenizer(br.readLine());
            int a=find(Integer.parseInt(t.nextToken())),b=find(Integer.parseInt(t.nextToken()));
            if(a!=b) {
                if(parent[a]>parent[b]) { int tmp=a;a=b;b=tmp; }
                parent[a]+=parent[b]; parent[b]=a; n--;
                largest=Math.max(largest,-parent[a]);
            }
            answer.append(n).append(' ').append(largest).append('\n');
        }
        System.out.print(answer);
    }
}
