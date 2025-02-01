// // declare module "*.svg?react" {
// //   import React from "react";
// //   const content: React.FC<React.SVGProps<SVGSVGElement>>;
// //   export default content;
// // }
// declare module "*.svg?react" {
//   import React from "react";
//   const content: React.ForwardRefExoticComponent<
//     React.SVGProps<SVGSVGElement> & React.RefAttributes<SVGSVGElement>
//   >;
//   export default content;
// }
