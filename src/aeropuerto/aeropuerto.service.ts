import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { AeropuertoEntity } from './aeropuerto.entity/aeropuerto.entity';
import { BusinessError, BusinessLogicException } from '../shared/errors/business-errors';

@Injectable()
export class AeropuertoService {
       constructor(
       @InjectRepository(AeropuertoEntity)
       private readonly aerolineaRepository: Repository<AeropuertoEntity>
   ){}

    async findAll(): Promise<AeropuertoEntity[]> {
         return this.aerolineaRepository.find({ relations: ['aerolineas'] });
    }
    
     async findOne(id: string): Promise<AeropuertoEntity> {
          const aeropuerto = await this.aerolineaRepository.findOne({where: {id}, relations: ["aerolineas"] } );
          if (!aeropuerto)
             throw new BusinessLogicException(`Aeropuerto con id ${id} no existe`, BusinessError.NOT_FOUND);
    
          return aeropuerto;
     }
    
     async create(aeropuerto: AeropuertoEntity): Promise<AeropuertoEntity> {

          if (aeropuerto.codigo.length !== 3) {
                throw new BusinessLogicException("El código del aeropuerto debe tener 3 caracteres", BusinessError.PRECONDITION_FAILED);
          }

          return this.aerolineaRepository.save(aeropuerto);
     }
    
     async update(id: string, aeropuerto: AeropuertoEntity): Promise<AeropuertoEntity> {
    
          if (aeropuerto.codigo.length !== 3) {
                throw new BusinessLogicException("El código del aeropuerto debe tener 3 caracteres", BusinessError.PRECONDITION_FAILED);
          }
          
          const persistedAeropuerto = await this.aerolineaRepository.findOne({where: {id}, relations: ["aerolineas"] } );
    
          if (!persistedAeropuerto)
             throw new BusinessLogicException(`Aeropuerto con id ${id} no existe`, BusinessError.NOT_FOUND);
    
          await this.aerolineaRepository.update(id, aeropuerto);
          return this.findOne(id);
     }
    
     async remove(id: string) {

          const persistedAeropuerto = await this.aerolineaRepository.findOne({where: {id}, relations: ["aerolineas"] } );
          
          if (!persistedAeropuerto)
             throw new BusinessLogicException(`Aeropuerto con id ${id} no existe`, BusinessError.NOT_FOUND);

          await this.aerolineaRepository.delete(id);
     }
}
