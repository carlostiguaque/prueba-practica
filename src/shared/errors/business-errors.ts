export class BusinessLogicException extends Error {
  constructor(public readonly message: string, public readonly type: BusinessError) {
    super(message);
  }
}

export enum BusinessError {
  NOT_FOUND,
  PRECONDITION_FAILED,
  BAD_REQUEST
}
