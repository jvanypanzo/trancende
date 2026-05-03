"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.CurrentUser = void 0;
const common_1 = require("@nestjs/common");
exports.CurrentUser = (0, common_1.createParamDecorator)((data, context) => {
    try {
        if (context.getType() === 'graphql') {
            const gqlContext = context.getArgByIndex(2);
            return gqlContext?.req?.user;
        }
        return context.switchToHttp().getRequest().user;
    }
    catch (error) {
        return null;
    }
});
//# sourceMappingURL=current-user.decorator.js.map