// let str = "II";
// let rev =  str.split(" ");
// let res = [];
// rev.forEach(item =>{ 
//     res.push(item.split("").reverse().join(""));
// })
// res = res.join(" ");
// console.log(res , str , res === str);

// let arr1 = [100 , 200 , 300 , 400];
// let arr2 = [100 , 200 , 300 , 400];
// console.log(arr1 === arr2); // false
// console.log(JSON.stringify(arr1), JSON.stringify(arr1) === JSON.stringify(arr2)); // true

// let str1 = "arjun";
// let str2 = "prajapati";
// let str3 = "";

// let n = str1.length > str2.length ? str1.length : str2.length;
// for(let i = 0; i < n; i++) {
//     str3 += (str1[i] || "") + (str2[i] || "");
// }
// console.log(str3);

const a = {
    name: "arjun",
    age: 25,
    loc : [ 654 , "india"]
}
const b = structuredClone(a);
b.age = 26;
b.loc[0] = 1000;
console.log(b , a);

