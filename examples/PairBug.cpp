// Deliberate defect: the same index can be used twice.
#include <iostream>
#include <unordered_map>
using namespace std;
int main(){
    int n,x,v;
    cin>>n>>x;
    unordered_map<int,int> pos;
    for(int i=1;i<=n;i++){
        cin>>v;
        pos[v]=i;
        if(pos.count(x-v)){
            cout<<i<<" "<<pos[x-v]<<"\n";
            return 0;
        }
    }
    cout<<"IMPOSSIBLE\n";
}
