#include <iostream>
using namespace std;

// int sum(int n){
//         if(n == 0){
//             return 0;
//         }
//         cout << n << endl;
//         return (sum(n/10)) + n%10;
// }

int fibonaci(int n , int sum){
    if( n ==0){
        return 0;
    }
   else if(n ==1){
        return 1;
    }
   
   else{
     sum = n - sum;
    cout << sum ;
     return fibonaci(n - 1 , sum) + fibonaci(n - 2 , sum);
   }
}

int hcf(int a , int b){

}
int main()
{
    // int ans = sum(132);
    // cout << ans;
        int sum =0;
        int value = fibonaci(7 , 7);
        cout << value ;
        // int f1 =0;
        // int f2 = 1;
        // int f3 = f1 + f2;
        // for(int i =2; i<=7; i++){
        //     f3 = f1 + f2;
        //     f1 = f2;
        //     f2 = f3;
        //     cout <<  f3 << endl;
        // }

        // for(int i =0; i<= 7; i++){
        //     cout << fibonaci(i);
        // }

    return 0;
}